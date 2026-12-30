import type { ReactElement } from 'react'
import { StyleSheet } from 'react-native'
import { afterEach, expect, test, vi } from 'vitest'

import { Platform, ScrollView } from '../../react-native-stub'
import { SliderRoot } from './slider-parts'

vi.mock('react', async function keepStateStill(readReact) {
  const react = await readReact<typeof import('react')>()

  function useStillState(first: unknown) {
    return [first, function keep() {}]
  }

  function useStillRef(current: unknown) {
    return { current }
  }

  return { ...react, useRef: useStillRef, useState: useStillState }
})

vi.mock('../hooks/use-right-to-left', function readLeftToRight() {
  return {
    useRightToLeft() {
      return false
    },
  }
})

vi.mock('../fields/field-words', function readNoFieldLabel() {
  return {
    useSpokenLabel() {
      return undefined
    },
  }
})

const { grab } = vi.hoisted(function createGrab() {
  return { grab() {} }
})

vi.mock('./slider-drag', function leaveDragOut() {
  return {
    useSliderDrag() {
      return { panHandlers: { onResponderGrant: grab }, rememberLayout() {} }
    },
  }
})

afterEach(function goBackToTheBrowser() {
  Platform.OS = 'web'
})

// What the slider lays under the finger, beside its track and thumbs.
function readSwipeHolder() {
  const entrance = SliderRoot({
    rootStyle: null,
    entranceStyle: null,
    thumbSize: 20,
    trackThickness: 6,
    children: null,
  })
  // Last, so it lies over the track and the thumbs.
  const [, holder] = entrance.props.children.props.children as ReactElement<
    object,
    (touches: object) => ReactElement<Record<string, unknown>> | null
  >[]

  return holder?.type?.(holder.props)
}

test('on an iPhone a slider holds a sideways swipe, so the screen stays', function holdsTheSwipe() {
  Platform.OS = 'ios'

  const holder = readSwipeHolder()
  const contentStyle = holder?.props['contentContainerStyle']
  const content = StyleSheet.flatten(contentStyle as object)

  // Only a row that can move both ways gets the finger before the back swipe.
  expect(holder?.type).toBe(ScrollView)
  expect(holder?.props['horizontal']).toBe(true)
  expect(holder?.props['contentOffset']).toEqual({ x: 50_000, y: 0 })
  expect(content).toMatchObject({ width: 100_000 })
  // A row does not scroll inside a view that holds the finger.
  expect(holder?.props['children']).toMatchObject({
    props: { onResponderGrant: grab },
  })
})

test('elsewhere a slider lays nothing under the finger', function laysNothing() {
  Platform.OS = 'android'

  expect(readSwipeHolder()).toBeNull()
})
