import { AccessibilityInfo, type ViewInstance } from 'react-native'

// On a phone the app shows the right screen itself, before it asks for a step.
export function bringTargetIntoView(_target: ViewInstance) {}

// A phone screen does not scroll behind an open tour.
export function followPageMoves(_onMove: () => void) {
  return function stopFollowing() {}
}

export function moveReaderToCard(cardWords: ViewInstance) {
  AccessibilityInfo.sendAccessibilityEvent(cardWords, 'focus')
}

export function keepReaderOnCard(cardWords: ViewInstance) {
  moveReaderToCard(cardWords)
}
