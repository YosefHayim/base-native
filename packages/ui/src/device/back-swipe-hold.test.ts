import { createElement, type ReactElement } from 'react'
import { ScrollView, StyleSheet } from 'react-native'
import { afterEach, expect, test, vi } from 'vitest'

import { Platform } from '../../react-native-stub'
import { BackSwipeHold } from './back-swipe-hold'

// The width of the row once it has been measured.
const MEASURED_WIDTH = 300

vi.mock('react', async function keepStateStill(readReact) {
  const react = await readReact<typeof import('react')>()

  function useMeasured(first: unknown) {
    if (first == null) {
      return [MEASURED_WIDTH, function keep() {}]
    }

    return [{}, function keep() {}]
  }

  return { ...react, useState: useMeasured }
})

vi.mock('react-native', async function addScrollEvents(readReactNative) {
  const reactNative = await readReactNative<Record<string, unknown>>()
  const { ScrollView: StubScrollView } = reactNative

  return {
    ...reactNative,
    Animated: {
      ScrollView: StubScrollView,
      View: reactNative['View'],
      event() {
        return function followRow() {}
      },
      subtract() {
        return 0
      },
    },
  }
})

const phone = Platform.OS

afterEach(function goBack() {
  Platform.OS = phone
})

const control = createElement('control')

function renderHold(disabled: boolean) {
  return BackSwipeHold({ disabled, children: control }) as ReactElement<
    Record<string, unknown>
  >
}

test('on an iPhone a control stands in a row that the back swipe waits for', function holds() {
  Platform.OS = 'ios'

  const row = renderHold(false)
  const content = StyleSheet.flatten(
    row.props['contentContainerStyle'] as object,
  )

  // Only a row wider than itself, with room behind it, gets the finger first.
  expect(row.type).toBe(ScrollView)
  expect(row.props['horizontal']).toBe(true)
  expect(row.props['scrollEnabled']).toBe(true)
  expect(row.props['contentOffset']).toEqual({ x: 50_000, y: 0 })
  expect(content).toMatchObject({ width: 100_300, paddingStart: 50_000 })
})

test('a disabled control lets an iPhone go back', function letsGo() {
  Platform.OS = 'ios'

  expect(renderHold(true).props['scrollEnabled']).toBe(false)
})

test('elsewhere a control stands as it is', function standsAlone() {
  Platform.OS = 'android'

  expect(renderHold(false)).toBe(control)
})
