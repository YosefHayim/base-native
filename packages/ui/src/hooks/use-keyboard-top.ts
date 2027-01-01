import { useEffect, useState } from 'react'
import { Keyboard, type KeyboardEvent, Platform } from 'react-native'

// How far down the screen the keyboard starts, or null while it is away. A
// browser makes room for its own keyboard.
export function useKeyboardTop(): number | null {
  const [keyboardTop, setKeyboardTop] = useState(readOpenKeyboardTop)

  useEffect(function followKeyboard() {
    if (Platform.OS == 'web') {
      return
    }

    function rememberKeyboard(event: KeyboardEvent) {
      setKeyboardTop(event.endCoordinates.screenY)
    }

    function forgetKeyboard() {
      setKeyboardTop(null)
    }

    // Android only tells once the keyboard has finished moving.
    const listeners = [
      Keyboard.addListener('keyboardDidShow', rememberKeyboard),
      Keyboard.addListener('keyboardDidHide', forgetKeyboard),
    ]

    // An iPhone also tells before it moves. What opens in between has missed
    // that, so it needs the two above as well.
    if (Platform.OS == 'ios') {
      listeners.push(
        Keyboard.addListener('keyboardWillShow', rememberKeyboard),
        Keyboard.addListener('keyboardWillHide', forgetKeyboard),
      )
    }

    return function stopFollowing() {
      for (const listener of listeners) {
        listener.remove()
      }
    }
  }, [])

  return keyboardTop
}

// A sheet often opens while someone types, and nobody tells it of a keyboard
// that was there before.
function readOpenKeyboardTop(): number | null {
  if (Platform.OS == 'web' || Keyboard.isVisible() == false) {
    return null
  }

  return Keyboard.metrics()?.screenY ?? null
}
