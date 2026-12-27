import { useEffect, useState } from 'react'
import { Keyboard, type KeyboardEvent, Platform, TextInput } from 'react-native'

export function readFocusedField(): unknown {
  return TextInput.State.currentlyFocusedInput()
}

// How far down the screen the keyboard starts, or null while it is away.
export function useKeyboardTop(): number | null {
  const [keyboardTop, setKeyboardTop] = useState<number | null>(null)

  useEffect(function followKeyboard() {
    function rememberKeyboard(event: KeyboardEvent) {
      // The form moves together with the keyboard, not after it.
      Keyboard.scheduleLayoutAnimation(event)
      setKeyboardTop(event.endCoordinates.screenY)
    }

    function forgetKeyboard(event: KeyboardEvent) {
      Keyboard.scheduleLayoutAnimation(event)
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
