import { createElement, type ReactElement } from 'react'
import { ScrollView, StyleSheet } from 'react-native'
import { afterEach, expect, test, vi } from 'vitest'

import { Platform } from '../../tests/react-native-stub'
import { BackSwipeHold } from './back-swipe-hold'

vi.mock('react', async function keepStateStill(readReact) {
  const react = await readReact<typeof import('react')>()

  return {
    ...react,
    useState: function keepNothing() {
      return [0, function keep() {}]
    },
  }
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

function readStyle(row: ReactElement<Record<string, unknown>>, name: string) {
  return StyleSheet.flatten(row.props[name] as object) as Record<
    string,
    unknown
  >
}

test('on an iPhone a control stands in a row that the back swipe waits for', function holds() {
  Platform.OS = 'ios'

  const row = renderHold(false)

  // Only a row wider inside than outside, with room behind it, gets the finger.
  expect(row.type).toBe(ScrollView)
  expect(row.props['horizontal']).toBe(true)
  expect(row.props['scrollEnabled']).toBe(true)
  expect(row.props['contentInset']).toEqual({ left: 50_000, right: 50_000 })
  expect(readStyle(row, 'contentContainerStyle')['paddingEnd']).toBe(1)
})

test('the row takes no more and no less room than its control', function keepsLayout() {
  Platform.OS = 'ios'

  const row = renderHold(false)
  const content = readStyle(row, 'contentContainerStyle')
  const holder = readStyle(row, 'style')

  // The extra point inside is given back outside, and no width is fixed, so a
  // centered parent still shrinks the row to the control.
  expect(content['marginEnd']).toBe(-1)
  expect(content['width']).toBeUndefined()
  expect(content['paddingStart']).toBeUndefined()
  expect(holder['width']).toBeUndefined()
  expect(holder['flexGrow']).toBe(0)
})

test('a control between two buttons fills the width that is left', function fillsItsLine() {
  Platform.OS = 'ios'

  const row = BackSwipeHold({
    children: control,
    style: { flex: 1 },
  }) as ReactElement<Record<string, unknown>>
  const holder = readStyle(row, 'style')

  // On a phone "flexGrow: 0" wins over "flex: 1", and the control is gone.
  expect(holder['flex']).toBe(1)
  expect(holder['flexGrow']).toBeUndefined()
  expect(holder['flexShrink']).toBeUndefined()
})

test('a disabled control lets an iPhone go back', function letsGo() {
  Platform.OS = 'ios'

  expect(renderHold(true).props['scrollEnabled']).toBe(false)
})

test('elsewhere a control stands as it is', function standsAlone() {
  Platform.OS = 'android'

  expect(renderHold(false)).toBe(control)
})
