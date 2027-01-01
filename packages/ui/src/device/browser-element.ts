// The types of React Native leave out what an element of a browser can do. So each
// caller describes the part that it uses, as in canListenTo<PageElement>(node).
// Only the one named function is checked. The rest of that type is a promise.

export function canListenTo<BrowserElement>(
  node: unknown,
): node is BrowserElement {
  return typeof node == 'object' && node != null && 'addEventListener' in node
}

// Whether the browser can ask it about a selector, such as ":focus-visible".
export function canMatchSelectors<BrowserElement>(
  node: unknown,
): node is BrowserElement {
  return typeof node == 'object' && node != null && 'matches' in node
}

// An older browser cannot move an element by itself.
export function canBrowserAnimate<BrowserElement>(
  node: unknown,
): node is BrowserElement {
  return (
    typeof node == 'object' &&
    node != null &&
    'animate' in node &&
    typeof node.animate == 'function'
  )
}
