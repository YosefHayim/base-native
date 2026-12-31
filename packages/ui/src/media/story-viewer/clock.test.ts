import { isValidElement, type ReactNode } from 'react'
import { StyleSheet } from 'react-native'
import { expect, test, vi } from 'vitest'

import { StoryStage } from './story-viewer-parts'

vi.mock('../overlays/use-viewer-room', async function readPhone(readRoom) {
  const room = await readRoom<typeof import('../overlays/use-viewer-room')>()

  return {
    ...room,
    useViewerRoom() {
      return { top: 54, bottom: 34, left: 0, right: 0 }
    },
  }
})

// The stand-in for React Native has no moving values, so these only stand still.
vi.mock('react-native', async function addMovingValues(readReactNative) {
  const reactNative = await readReactNative<{ Animated: object }>()

  function still() {
    return 0
  }

  class Value {
    interpolate = still
    setValue() {}
  }

  return {
    ...reactNative,
    Animated: {
      ...reactNative.Animated,
      Value,
      ValueXY: class {
        x = new Value()
        y = new Value()
      },
      add: still,
      divide: still,
      multiply: still,
      subtract: still,
    },
  }
})

vi.mock('react', async function keepHooksStill(readReact) {
  const react = await readReact<typeof import('react')>()

  return {
    ...react,
    useCallback: function keepFunction(callback: unknown) {
      return callback
    },
    useEffect: function skipEffect() {},
    useEffectEvent: function keepEvent(event: unknown) {
      return event
    },
    useLayoutEffect: function skipLayoutEffect() {},
    useMemo: function compute(create: () => unknown) {
      return create()
    },
    useRef: function keepRef(current: unknown) {
      return { current }
    },
    useContext: function readDefault(context: { _currentValue: unknown }) {
      return context._currentValue
    },
    useSyncExternalStore: function readStore(
      _listen: unknown,
      read: () => unknown,
    ) {
      return read()
    },
    useState: function keepState(first: unknown) {
      if (typeof first == 'function') {
        return [first(), function keep() {}]
      }

      return [first, function keep() {}]
    },
  }
})

interface Room {
  faces: number[]
  buttons: number[]
}

// What the faces and the row of buttons are told to leave free at the top.
function readRoomAtTheTop(node: ReactNode, room: Room) {
  if (Array.isArray(node)) {
    for (const child of node) {
      readRoomAtTheTop(child, room)
    }

    return room
  }

  if (isValidElement(node) == false) {
    return room
  }

  const { topRoom, style, children } = node.props as {
    topRoom?: number
    style?: object
    children?: ReactNode
  }
  const flat = StyleSheet.flatten(style) as { marginTop?: number } | undefined

  if (topRoom != null) {
    room.faces.push(topRoom)
  }

  if (flat?.marginTop != null) {
    room.buttons.push(flat.marginTop)
  }

  return readRoomAtTheTop(children, room)
}

const story = {
  id: 'ines',
  name: 'Ines',
  slides: [{ id: 'wheel', label: 'A bowl' }],
}

test('a story that fills the screen starts its words and buttons below the clock', function staysBelow() {
  const settings = {
    stories: [story],
    shownStory: story,
    seen: [],
    isOpen: true,
    isThereAtOnce: true,
    stage: 'screen',
    words: {
      slidePlace() {
        return 'Slide 1 of 1'
      },
    },
    onStoryChange() {},
    onSeen() {},
    onClose() {},
    onGone() {},
    renderButtons() {
      return null
    },
    renderStep() {
      return null
    },
  } as unknown as Parameters<typeof StoryStage>[0]

  const stage = StoryStage(settings)
  const room = readRoomAtTheTop(stage, { faces: [], buttons: [] })

  expect(room).toEqual({ faces: [54], buttons: [54] })
})
