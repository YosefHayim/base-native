import type { ViewInstance } from 'react-native'

// A phone has no focus to remember: its screen reader moves to the new screen
// by itself, because the screens below are hidden from it.
export function rememberPressed() {
  return function focusPressed() {}
}

export function focusScreen(_screen: ViewInstance | null) {}
