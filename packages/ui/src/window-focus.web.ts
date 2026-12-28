interface PageWindow {
  contains: (element: unknown) => boolean
  focus: (options: { preventScroll: boolean }) => void
}

declare const document: { activeElement: unknown }

// Give this as the ref of a window with tabIndex -1. The keyboard then starts
// on the window itself: on its first button, the Enter that opened the window
// would press that button too. A field that took the focus itself keeps it.
export function focusWindow(card: unknown) {
  if (isPageWindow(card) == false || card.contains(document.activeElement)) {
    return
  }

  card.focus({ preventScroll: true })
}

function isPageWindow(card: unknown): card is PageWindow {
  return typeof card == 'object' && card != null && 'contains' in card
}
