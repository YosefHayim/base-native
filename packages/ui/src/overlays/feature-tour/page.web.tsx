interface PageElement {
  scrollIntoView: (options: { block: 'center'; behavior: 'instant' }) => void
  getBoundingClientRect: () => { top: number; bottom: number }
  focus: (options: { preventScroll: boolean }) => void
  closest: (selector: string) => PageElement | null
  contains: (element: unknown) => boolean
}

interface PageWindow {
  innerHeight: number
  addEventListener: (
    name: 'scroll' | 'resize',
    listener: () => void,
    isCapturing: boolean,
  ) => void
  removeEventListener: PageWindow['addEventListener']
}

declare const window: PageWindow
declare const document: { activeElement: unknown }

export function bringTargetIntoView(target: PageElement) {
  const { top, bottom } = target.getBoundingClientRect()
  const isWhollyVisible = top >= 0 && bottom <= window.innerHeight

  if (isWhollyVisible) {
    return
  }

  target.scrollIntoView({ block: 'center', behavior: 'instant' })
}

// Scrolling does not bubble. Listening on the way down also hears the parts of
// the page that scroll on their own.
export function followPageMoves(onMove: () => void) {
  window.addEventListener('scroll', onMove, true)
  window.addEventListener('resize', onMove, true)

  return function stopFollowing() {
    window.removeEventListener('scroll', onMove, true)
    window.removeEventListener('resize', onMove, true)
  }
}

export function moveReaderToCard(cardWords: PageElement) {
  cardWords.focus({ preventScroll: true })
}

// Somebody who presses Next with the keyboard keeps standing on Next, and the
// card reads itself aloud. Back is gone on the first step, so there the focus
// returns to the words.
export function keepReaderOnCard(cardWords: PageElement) {
  const dialog = cardWords.closest('[role=dialog]')

  if (dialog?.contains(document.activeElement)) {
    return
  }

  moveReaderToCard(cardWords)
}
