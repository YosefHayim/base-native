import { AccessibilityInfo, type ViewInstance } from 'react-native'

// The screen reader follows on a phone, and the keyboard on the web.
export function focusOn(target: ViewInstance | null) {
  if (target == null) {
    return
  }

  AccessibilityInfo.sendAccessibilityEvent(target, 'focus')
}

// Only a window of the browser pulls the focus back into itself.
export function letPageHaveFocus(_cross: unknown, _pageButton: unknown) {}

export function holdFocusInMenu(_cross: unknown) {}
