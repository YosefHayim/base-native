import type { ViewInstance } from 'react-native'

// Remembers what was pressed. What it returns puts the focus back there.
export function rememberPressed() {
  const pressed = document.activeElement

  return function focusPressed() {
    if (pressed instanceof HTMLElement && pressed.isConnected) {
      pressed.focus({ preventScroll: true })
    }
  }
}

// A screen reader says the name of the screen, and the next Tab leads to the
// first button on it.
export function focusScreen(screen: ViewInstance | null) {
  if (screen instanceof HTMLElement) {
    screen.tabIndex = -1
    screen.style.outline = 'none'
    screen.focus({ preventScroll: true })
  }
}
