interface PageElement {
  style: object
  contains: (element: unknown) => boolean
  focus: (options: { preventScroll: boolean }) => void
  setAttribute: (name: string, value: string) => void
  showPopover?: () => void
}

interface PageEvent {
  key?: string
  target: unknown
  preventDefault: () => void
  stopPropagation: () => void
}

interface Page {
  activeElement: unknown
  body: unknown
  addEventListener: (
    name: 'keydown' | 'pointerup',
    listener: (event: PageEvent) => void,
    isCapturing: boolean,
  ) => void
  removeEventListener: Page['addEventListener']
}

interface OpenPeek {
  card: PageElement
  number: PageElement
}

interface PeekDismissals extends OpenPeek {
  isPinned: boolean
  onClose: () => void
}

declare const document: Page

// The layer has no size, so it covers nothing. It stands inside the sentence,
// so it also drops what the sentence would hand down to its words.
const LAYER_STYLE = {
  position: 'fixed',
  inset: '0 auto auto 0',
  width: '0',
  height: '0',
  overflow: 'visible',
  fontStyle: 'normal',
  letterSpacing: 'normal',
  textAlign: 'start',
  textTransform: 'none',
  whiteSpace: 'normal',
}

// The browser draws a popover above everything, and no box around the sentence
// can cut it off. A manual one leaves the focus and the page alone.
export function raiseAboveThePage(layer: PageElement) {
  Object.assign(layer.style, LAYER_STYLE)
  layer.setAttribute('popover', 'manual')
  layer.showPopover?.()
}

export function holdFocusInCard({ card, number }: OpenPeek) {
  card.focus({ preventScroll: true })

  return function giveFocusBack() {
    const focused = document.activeElement
    const isLeftOver = focused == document.body || card.contains(focused)

    if (isLeftOver) {
      number.focus({ preventScroll: true })
    }
  }
}

export function followDismissals({
  card,
  number,
  isPinned,
  onClose,
}: PeekDismissals) {
  // Only the card closes, not also a dialog that the sentence stands in.
  function closeOnEscape(event: PageEvent) {
    if (event.key == 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      onClose()
    }
  }

  function closeOnPressOutside({ target }: PageEvent) {
    const isInside = card.contains(target) || number.contains(target)

    if (isPinned && isInside == false) {
      onClose()
    }
  }

  document.addEventListener('keydown', closeOnEscape, true)
  document.addEventListener('pointerup', closeOnPressOutside, true)

  return function stopFollowing() {
    document.removeEventListener('keydown', closeOnEscape, true)
    document.removeEventListener('pointerup', closeOnPressOutside, true)
  }
}
