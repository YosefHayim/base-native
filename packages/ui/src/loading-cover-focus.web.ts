interface Focusable {
  focus: (options: { preventScroll: boolean }) => void
  isConnected: boolean
}

interface BrowserPage {
  activeElement: unknown
  body: unknown
}

declare const document: BrowserPage

// A browser drops the focus from a part that is made inert. When it can be used
// again, the person goes on where they were, unless they went somewhere else.
export function rememberFocus() {
  const focusedBefore = document.activeElement

  return function giveFocusBack() {
    const hasMovedOn = document.activeElement != document.body

    if (hasMovedOn || isFocusable(focusedBefore) == false) {
      return
    }

    if (focusedBefore.isConnected) {
      focusedBefore.focus({ preventScroll: true })
    }
  }
}

function isFocusable(element: unknown): element is Focusable {
  if (typeof element != 'object' || element == null) {
    return false
  }

  return 'focus' in element && 'isConnected' in element
}
