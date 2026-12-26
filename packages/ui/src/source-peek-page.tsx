import type { PressableInstance, ViewInstance } from 'react-native'

export interface OpenPeek {
  card: ViewInstance
  number: PressableInstance
}

export interface PeekDismissals extends OpenPeek {
  isPinned: boolean
  onClose: () => void
}

// A phone shows the card in a window of its own, which does all of this itself.
export function raiseAboveThePage(_layer: ViewInstance) {}

export function holdFocusInCard(_peek: OpenPeek) {
  return function giveFocusBack() {}
}

export function followDismissals(_dismissals: PeekDismissals) {
  return function stopFollowing() {}
}
