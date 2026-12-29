interface FocusableElement {
  focus: (options: { preventScroll: boolean }) => void
}

// The controls type-check without the browser's own types.
declare const document: { activeElement: unknown }

// The row that was pressed, before the detail covers it.
export function readFocusedElement(): unknown {
  return document.activeElement
}

// Back in the list, the Tab key goes on from that row.
export function giveFocusBack(element: unknown) {
  if (isFocusable(element)) {
    element.focus({ preventScroll: true })
  }
}

// React Native only knows the cursor of a button.
export function showResizeCursor(element: unknown) {
  if (isStyled(element)) {
    element.style.cursor = 'ew-resize'
  }
}

function isStyled(element: unknown): element is { style: { cursor: string } } {
  return typeof element == 'object' && element != null && 'style' in element
}

function isFocusable(element: unknown): element is FocusableElement {
  return typeof element == 'object' && element != null && 'focus' in element
}
