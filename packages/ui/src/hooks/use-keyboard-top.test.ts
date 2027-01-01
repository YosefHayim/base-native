import { beforeEach, expect, test, vi } from 'vitest'

import { useKeyboardTop } from './use-keyboard-top'

const SCREEN_Y = 539

type TellKeyboard = (event: { endCoordinates: { screenY: number } }) => void

const { phone, screenPart } = vi.hoisted(function createPhone() {
  return {
    phone: {
      system: 'android',
      isKeyboardOpen: false,
      listeners: new Map<string, TellKeyboard>(),
    },
    screenPart: { keyboardTop: undefined as number | null | undefined },
  }
})

vi.mock('react-native', function createReactNative() {
  return {
    Platform: {
      get OS() {
        return phone.system
      },
    },
    Keyboard: {
      isVisible() {
        return phone.isKeyboardOpen
      },
      metrics() {
        if (phone.isKeyboardOpen) {
          return { screenY: SCREEN_Y }
        }

        return undefined
      },
      addListener(eventName: string, listener: TellKeyboard) {
        phone.listeners.set(eventName, listener)

        return { remove() {} }
      },
    },
  }
})

// One part of a screen that remembers one thing.
vi.mock('react', function createReact() {
  return {
    useEffect(follow: () => void) {
      follow()
    },
    useState(first: null | (() => number | null)) {
      if (screenPart.keyboardTop === undefined) {
        screenPart.keyboardTop = first?.() ?? null
      }

      function remember(keyboardTop: number | null) {
        screenPart.keyboardTop = keyboardTop
      }

      return [screenPart.keyboardTop, remember]
    },
  }
})

// Nothing is drawn here, so this is a plain function and not a hook.
const readKeyboardTop = useKeyboardTop

beforeEach(function startAgain() {
  phone.system = 'android'
  phone.isKeyboardOpen = false
  phone.listeners.clear()
  screenPart.keyboardTop = undefined
})

function tell(eventName: string, screenY: number) {
  phone.listeners.get(eventName)?.({ endCoordinates: { screenY } })
}

test.each(['android', 'ios'])(
  'what opens on %s while someone types knows where the keyboard is',
  function knowsTheOpenKeyboard(system) {
    phone.system = system
    phone.isKeyboardOpen = true

    expect(readKeyboardTop()).toBe(SCREEN_Y)
  },
)

test('without a keyboard nothing makes room', function keepsItsPlace() {
  expect(readKeyboardTop()).toBeNull()
})

test('a browser makes room for its own keyboard', function leavesItToTheBrowser() {
  phone.system = 'web'
  phone.isKeyboardOpen = true

  expect(readKeyboardTop()).toBeNull()
})

test('what opens on an iPhone while the keyboard is on its way out comes down again', function comesDown() {
  phone.system = 'ios'
  phone.isKeyboardOpen = true
  readKeyboardTop()

  // That it will hide was told before this part was there.
  tell('keyboardDidHide', 874)

  expect(readKeyboardTop()).toBeNull()
})
