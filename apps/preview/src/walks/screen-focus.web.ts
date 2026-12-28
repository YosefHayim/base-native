import type { ViewInstance } from 'react-native'

function isTypingInFront() {
  const focused = document.activeElement

  return (
    focused instanceof HTMLInputElement && focused.closest('[inert]') == null
  )
}

// Remembers what was pressed. What it returns puts the focus back there.
export function rememberPressed() {
  const pressed = document.activeElement

  return function focusPressed() {
    // The screen in front has put it somewhere already, such as in a search.
    if (isTypingInFront()) {
      return
    }

    if (pressed instanceof HTMLElement && pressed.isConnected) {
      pressed.focus({ preventScroll: true })
    }
  }
}

// A screen reader says the name of the screen, and the next Tab leads to the
// first button on it.
export function focusScreen(screen: ViewInstance | null) {
  if (screen instanceof HTMLElement == false) {
    return
  }

  if (
    isTypingInFront() == false ||
    screen.contains(document.activeElement) == false
  ) {
    screen.tabIndex = -1
    screen.style.outline = 'none'
    screen.focus({ preventScroll: true })
  }
}
