import type { ToastEdge } from '../use-swipe-away'

// Every place is a distance from the top of the window.
export interface DialogPlaces {
  windowHeight: number
  // Null while the keyboard is away.
  keyboardTop: number | null
  cardTop: number
  cardBottom: number
  headingBottom: number
  footerTop: number
  // On Android a dialog reaches under the bars of the phone.
  barAtTop: number
  barAtBottom: number
}

interface ToastPlaceChoice {
  dialog: DialogPlaces
  wantedEdge: ToastEdge
  toastsHeight: number
  gap: number
  topInset: number
  bottomInset: number
}

// How far the toasts stand from the edge of the window they come from.
interface ToastPlace {
  edge: ToastEdge
  distance: number
}

// How much the keyboard covers at the bottom of a page.
export function readCoveredHeight(
  pageBottom: number,
  keyboardTop: number | null,
): number {
  if (keyboardTop == null) {
    return 0
  }

  return Math.max(pageBottom - keyboardTop, 0)
}

// A toast belongs to the window, and never covers the buttons of the dialog it
// came from.
export function pickToastPlace({
  dialog,
  wantedEdge,
  toastsHeight,
  gap,
  topInset,
  bottomInset,
}: ToastPlaceChoice): ToastPlace {
  const keyboardTop = dialog.keyboardTop ?? dialog.windowHeight
  const isKeyboardUp = keyboardTop < dialog.windowHeight
  const highestTop = Math.max(topInset, dialog.barAtTop) + gap
  let lowestBottom = keyboardTop - gap

  // The home indicator is behind the keyboard while that is up.
  if (isKeyboardUp == false) {
    lowestBottom -= Math.max(bottomInset, dialog.barAtBottom)
  }

  const fitsAbove = highestTop + toastsHeight + gap <= dialog.cardTop
  const fitsBelow = lowestBottom - toastsHeight - gap >= dialog.cardBottom

  const atTop: ToastPlace = { edge: 'top', distance: highestTop }
  const atBottom: ToastPlace = {
    edge: 'bottom',
    distance: dialog.windowHeight - lowestBottom,
  }

  if (wantedEdge == 'top' && fitsAbove) {
    return atTop
  }

  if (fitsBelow) {
    return atBottom
  }

  if (fitsAbove) {
    return atTop
  }

  // No free room around the card, so it lies over the message.
  const messageBottom = Math.min(dialog.footerTop, keyboardTop)
  const messageHeight = messageBottom - dialog.headingBottom

  if (messageHeight >= toastsHeight) {
    const roomAround = (messageHeight - toastsHeight) / 2

    return { edge: 'top', distance: dialog.headingBottom + roomAround }
  }

  const lowestTop = Math.max(messageBottom - toastsHeight, 0)

  return { edge: 'top', distance: Math.min(highestTop, lowestTop) }
}
