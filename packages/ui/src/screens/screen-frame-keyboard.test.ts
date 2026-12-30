import { createElement, type ReactElement } from 'react'
import { Platform, StyleSheet } from 'react-native'
import { afterEach, expect, test, vi } from 'vitest'

import { useKeyboardFit } from './keyboard-fit'
import { ScreenFrame } from './screen-frame'

const { keyboard } = vi.hoisted(function createKeyboard() {
  return { keyboard: { top: null as number | null } }
})

vi.mock('../hooks/use-keyboard-top', function readTestKeyboard() {
  return {
    useKeyboardTop() {
      return keyboard.top
    },
  }
})

vi.mock('../hooks/use-words', function readBackWord() {
  return {
    useSharedWords() {
      return { back: 'Back' }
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
    useRef: function keepRef(current: unknown) {
      return { current }
    },
    useState: function keepState(first: unknown) {
      return [first, function keep() {}]
    },
  }
})

const phone = Platform.OS
// The keyboard is faked, so this is a plain function here and not a hook.
const readKeyboardFit = useKeyboardFit

afterEach(function closeKeyboard() {
  Platform.OS = phone
  keyboard.top = null
})

// The footer is the last part of the screen.
function readFooterPadding(bottomInset: number) {
  const screen = ScreenFrame({
    footer: createElement('footer'),
    insets: { top: 24, bottom: bottomInset },
  }) as ReactElement<{ children: ReactElement<{ style: object }>[] }>
  const footer = screen.props.children.at(-1)
  const footerStyle = StyleSheet.flatten(footer?.props.style)

  return footerStyle?.['paddingBottom' as keyof typeof footerStyle]
}

test('an open Android keyboard leaves no bottom inset under the footer', function keepsRoomOnce() {
  Platform.OS = 'android'
  keyboard.top = 341

  // Some Android apps count the keyboard into the inset, so it would count twice.
  expect(readFooterPadding(299)).toBe(16)
})

test('a closed Android keyboard leaves the footer above the gesture bar', function keepsBar() {
  Platform.OS = 'android'

  expect(readFooterPadding(24)).toBe(40)
})

test('an iPhone screen keeps the room it had', function keepsIphone() {
  Platform.OS = 'ios'
  keyboard.top = 500

  expect(readKeyboardFit(34)).toEqual({ keyboardOffset: -34, bottomRoom: 34 })
})

test('Android gives the keyboard all of its room', function givesAllRoom() {
  Platform.OS = 'android'
  keyboard.top = 341

  expect(readKeyboardFit(24)).toEqual({ keyboardOffset: 0, bottomRoom: 0 })
})
