// The type list of React Native leaves out what a browser's element can do. Each
// caller names the little that it uses, such as canListenTo<PageElement>(node).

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

// Older browsers, and the page before it is in one, cannot move an element.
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
