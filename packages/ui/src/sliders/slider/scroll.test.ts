import type { ReactElement } from 'react'
import { beforeEach, expect, test, vi } from 'vitest'

import { SliderRoot } from './parts'

// Keeps the state of the slider between two renders, as React would.
const { slots } = vi.hoisted(function createSlots() {
  return { slots: { kept: [] as unknown[], next: 0 } }
})

vi.mock('react', async function keepStateInSlots(readReact) {
  const react = await readReact<typeof import('react')>()

  function useKept(first: unknown) {
    const place = slots.next
    slots.next += 1

    if (place in slots.kept == false) {
      slots.kept[place] = typeof first == 'function' ? first() : first
    }

    return [
      slots.kept[place],
      function keep(value: unknown) {
        slots.kept[place] = value
      },
    ]
  }

  return {
    ...react,
    useState: useKept,
    useRef: function useKeptRef(current: unknown) {
      const [ref] = useKept({ current })

      return ref
    },
    useLayoutEffect: function runNow(effect: () => void) {
      effect()
    },
    useEffect: function skipEffect() {},
  }
})

// A PanResponder hands its callbacks to the view as responder props.
vi.mock('react-native', async function mapPanCallbacks(readReactNative) {
  const reactNative = await readReactNative<Record<string, unknown>>()

  return {
    ...reactNative,
    Animated: {
      ...(reactNative['Animated'] as object),
      spring() {
        return { start() {} }
      },
    },
    PanResponder: {
      create(callbacks: Record<string, unknown>) {
        return {
          panHandlers: {
            onResponderGrant: callbacks['onPanResponderGrant'],
            onResponderRelease: callbacks['onPanResponderRelease'],
            onResponderTerminate: callbacks['onPanResponderTerminate'],
          },
        }
      },
    },
  }
})

vi.mock('../../hooks/use-right-to-left', function readLeftToRight() {
  return {
    useRightToLeft() {
      return false
    },
  }
})

vi.mock('../../hooks/use-reduced-motion', function readMotion() {
  return {
    useReducedMotion() {
      return true
    },
    useTimeScale() {
      return 1
    },
  }
})

vi.mock('../../fields/field/words', function readNoFieldLabel() {
  return {
    useSpokenLabel() {
      return undefined
    },
  }
})

type Props = Record<string, (event?: unknown) => unknown>

beforeEach(function forgetState() {
  slots.kept = []
})

function renderSlider(onValueChange: (thumbs: readonly number[]) => void) {
  slots.next = 0

  return SliderRoot({
    rootStyle: null,
    entranceStyle: null,
    thumbSize: 20,
    trackThickness: 6,
    defaultValue: [20],
    onValueChange,
    children: null,
  })
}

// The props of every view from the outside in, down to the one that is touched.
function listViews(element: ReactElement): Props[] {
  const props = element.props as Props & { children?: ReactElement }
  const inside = props.children

  if (inside == null || typeof inside.props != 'object') {
    return [props]
  }

  return [props, ...listViews(inside)]
}

function openSlider() {
  const onValueChange = vi.fn()
  renderSlider(onValueChange)
  const views = listViews(renderSlider(onValueChange))
  const touched = views.findLast(function takesTouches(props) {
    return props['onLayout'] != null
  })
  const frame = views.find(function watchesMoves(props) {
    return props['onMoveShouldSetResponderCapture'] != null
  })

  touched?.['onLayout']?.({
    nativeEvent: { layout: { width: 200, height: 44 } },
  })

  return { onValueChange, touched, frame }
}

function touch(across: number, down: number) {
  return {
    nativeEvent: {
      locationX: across,
      locationY: down,
      pageX: across,
      pageY: down,
      timestamp: 0,
    },
  }
}

test('scrolling the page over a slider leaves its value alone', function scrolls() {
  const { onValueChange, touched } = openSlider()

  touched?.['onResponderGrant']?.(touch(150, 20))
  touched?.['onResponderTerminate']?.(touch(150, 90))

  expect(onValueChange).not.toHaveBeenCalled()
})

test('a tap on a slider sets the value there', function taps() {
  const { onValueChange, touched } = openSlider()

  touched?.['onResponderGrant']?.(touch(150, 20))
  touched?.['onResponderRelease']?.(touch(150, 20))

  expect(onValueChange).toHaveBeenLastCalledWith([75])
})

test('a sideways drag on a slider sets the value under the finger', function drags() {
  const { onValueChange, touched, frame } = openSlider()

  touched?.['onResponderGrant']?.(touch(40, 20))

  expect(frame?.['onMoveShouldSetResponderCapture']?.(touch(60, 21))).toBe(true)

  frame?.['onResponderMove']?.(touch(100, 21))

  expect(onValueChange).toHaveBeenLastCalledWith([50])
})
