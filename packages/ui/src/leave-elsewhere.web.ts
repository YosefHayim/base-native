type LeavingEvent = 'pointerdown' | 'focusin'

interface PageEvent {
  target: unknown
}

interface PageElement {
  parentElement: { contains: (target: unknown) => boolean }
}

type PageListener = (event: PageEvent) => void

declare const document: {
  addEventListener: (
    name: LeavingEvent,
    listener: PageListener,
    onTheWayDown: boolean,
  ) => void
  removeEventListener: (
    name: LeavingEvent,
    listener: PageListener,
    onTheWayDown: boolean,
  ) => void
}

// Tells when a press or the focus goes to another part of the page. What stands
// beside the part, under the same parent, still belongs to it.
export function watchElsewhere(part: unknown, leave: () => void) {
  if (isPageElement(part) == false) {
    return function stopWatchingNothing() {}
  }

  const { parentElement } = part

  function leaveWhenOutside({ target }: PageEvent) {
    if (parentElement.contains(target) == false) {
      leave()
    }
  }

  document.addEventListener('pointerdown', leaveWhenOutside, true)
  document.addEventListener('focusin', leaveWhenOutside, true)

  return function stopWatching() {
    document.removeEventListener('pointerdown', leaveWhenOutside, true)
    document.removeEventListener('focusin', leaveWhenOutside, true)
  }
}

function isPageElement(part: unknown): part is PageElement {
  return (
    typeof part == 'object' &&
    part != null &&
    'parentElement' in part &&
    part.parentElement != null
  )
}
