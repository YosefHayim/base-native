import { AccessibilityInfo, Platform, type ViewInstance } from 'react-native'

// The keyboard follows on the web, and the screen reader on a phone.
export function focusOn(target: ViewInstance | null) {
  if (target == null) {
    return
  }

  if (Platform.OS == 'web') {
    target.focus()
    return
  }

  AccessibilityInfo.sendAccessibilityEvent(target, 'focus')
}
