import { Platform } from 'react-native'

import { useKeyboardTop } from '../hooks/use-keyboard-top'

// What a screen with a footer keeps free at its bottom, and the offset for its
// KeyboardAvoidingView.
export function useKeyboardFit(bottomInset: number) {
  const keyboardTop = useKeyboardTop()

  if (Platform.OS != 'android') {
    return { keyboardOffset: -bottomInset, bottomRoom: bottomInset }
  }

  // Some Android apps count the keyboard into the bottom inset, and the screen
  // has already made room for the keyboard.
  if (keyboardTop != null) {
    return { keyboardOffset: 0, bottomRoom: 0 }
  }

  return { keyboardOffset: 0, bottomRoom: bottomInset }
}
