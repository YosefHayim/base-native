// Android gives a finger that moves up or down to the page around a control.
// Only a control that answers true when the finger comes to it keeps the finger.
// So onResponderGrant of everything you drag ends with this answer. PanResponder
// gives it by itself.
export const KEEP_FINGER = true

// For a control with nothing else to do when the finger comes to it.
export function keepFinger(): boolean {
  return KEEP_FINGER
}
