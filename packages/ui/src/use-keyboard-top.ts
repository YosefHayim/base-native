import { useEffect, useState } from 'react'
import { Keyboard, type KeyboardEvent, Platform } from 'react-native'

// How far down the screen the keyboard starts, or null while it is away. A
// browser makes room for its own keyboard.
export function useKeyboardTop(): number | null {
  const [keyboardTop, setKeyboardTop] = useState<number | null>(null)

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

    const { shown, hidden } = pickKeyboardEvents()
    const shownListener = Keyboard.addListener(shown, rememberKeyboard)
    const hiddenListener = Keyboard.addListener(hidden, forgetKeyboard)

    return function stopFollowing() {
      shownListener.remove()
      hiddenListener.remove()
    }
  }, [])

  return keyboardTop
}

// Android only tells once the keyboard has finished moving.
function pickKeyboardEvents() {
  if (Platform.OS == 'ios') {
    return { shown: 'keyboardWillShow', hidden: 'keyboardWillHide' } as const
  }

  return { shown: 'keyboardDidShow', hidden: 'keyboardDidHide' } as const
}
