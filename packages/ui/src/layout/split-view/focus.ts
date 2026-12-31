// On a phone nothing holds the keyboard focus after a press, so nothing is lost.
export function readFocusedElement(): unknown {
  return null
}

export function giveFocusBack(_element: unknown) {}

export function showResizeCursor(_element: unknown) {}
