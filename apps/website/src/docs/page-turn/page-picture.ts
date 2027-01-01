import { SCROLLER_ID } from '@/docs/component-page/section-glide'
import { copyAsPicture } from '@/docs/component-page/stage/copy-as-picture'

const FRONT_PAGE_ID = 'front-page'
const SCREEN = '[data-testid=app-screen]'
const DEVICE = '[data-testid=device]'

// A section that is much taller than the window is copied in smaller pieces.
const TALLEST_PIECE = 2

export function findLivePage() {
  return (
    document.getElementById(SCROLLER_ID) ??
    document.getElementById(FRONT_PAGE_ID)
  )
}

// What the window shows of this page now, and nothing of it is alive. It gets
// its place in the layer, so that every piece is as large as on the page.
export function takePictureOfPage(livePage: HTMLElement, layer: HTMLElement) {
  const place = livePage.getBoundingClientRect()
  const picture = document.createElement('div')

  picture.className = 'page-picture'
  Object.assign(picture.style, {
    left: `${place.left}px`,
    top: `${place.top}px`,
    width: `${place.width}px`,
    height: `${place.height}px`,
  })

  // Older pictures fade above it.
  layer.prepend(picture)

  for (const original of listSeenPieces(livePage, place)) {
    addPiece(original, picture)
  }

  return picture
}

// The screens with the component on them: two phones, one tablet, or the
// component without a device.
export function listShownScreens(page: ParentNode): HTMLElement[] {
  const code = page.querySelector<HTMLElement>('#stage-code')

  if (code != null) {
    return [code]
  }

  const stageObject = page.querySelector<HTMLElement>('#stage-object')

  if (stageObject == null) {
    return []
  }

  const shownScreens = listOuterParts(stageObject, SCREEN)

  if (shownScreens.length == 0) {
    return [stageObject]
  }

  return shownScreens
}

export function listShownDevices(page: ParentNode): HTMLElement[] {
  const stageObject = page.querySelector<HTMLElement>('#stage-object')

  if (stageObject == null) {
    return []
  }

  return listOuterParts(stageObject, DEVICE)
}

// Without the phone that nobody has chosen, and without what an example draws
// inside a screen.
function listOuterParts(stageObject: HTMLElement, selector: string) {
  const parts = [...stageObject.querySelectorAll<HTMLElement>(selector)]

  return parts.filter(function isShown(part) {
    const isInside = part.parentElement?.closest(selector) != null
    const isOnHiddenPhone =
      part.closest('[data-testid=stage-phone][inert]') != null

    return isInside == false && isOnHiddenPhone == false
  })
}

function listSeenPieces(element: Element, seenArea: DOMRect): Element[] {
  const pieces = [...element.children]

  return pieces.flatMap(function pickPiece(piece) {
    const { width, height, top, bottom } = piece.getBoundingClientRect()
    const isEmpty = width == 0 || height == 0

    if (isEmpty) {
      return listSeenPieces(piece, seenArea)
    }

    if (bottom <= seenArea.top || top >= seenArea.bottom) {
      return []
    }

    // The rules of a section only hold inside it, so it is copied as a whole.
    const isSection = element.id == 'component-content'

    if (isSection || height <= seenArea.height * TALLEST_PIECE) {
      return [piece]
    }

    return listSeenPieces(piece, seenArea)
  })
}

function addPiece(original: Element, picture: HTMLElement) {
  if (original instanceof HTMLElement == false) {
    return
  }

  const frame = document.createElement('div')
  const ownTheme = original.closest('[data-theme-scope]')

  if (ownTheme != null) {
    const themeMode = ownTheme.getAttribute('data-theme-scope') ?? ''

    frame.setAttribute('data-theme-scope', themeMode)
  }

  copyAsPicture({ original, frame, place: picture })
  keepDockInPlace(original, frame)
  keepScreensAsSeen(original, frame)
}

// The bar sticks to the end of the window, and a picture can't scroll.
function keepDockInPlace(original: HTMLElement, frame: HTMLElement) {
  const dock = original.querySelector('#stage-dock')
  const copiedDock = frame.querySelector<HTMLElement>('#stage-dock')

  if (dock != null && copiedDock != null) {
    const { top } = dock.getBoundingClientRect()
    const { top: copiedTop } = copiedDock.getBoundingClientRect()

    copiedDock.style.translate = `0 ${top - copiedTop}px`
  }
}

// A component that is only half there, because its page is left again, is half
// there in the picture too.
function keepScreensAsSeen(original: HTMLElement, frame: HTMLElement) {
  const copiedScreens = listShownScreens(frame)

  for (const [order, screen] of listShownScreens(original).entries()) {
    const copiedScreen = copiedScreens[order]

    if (copiedScreen != null) {
      copiedScreen.style.opacity = getComputedStyle(screen).opacity
    }
  }

  const copiedDevices = listShownDevices(frame)

  for (const [order, device] of listShownDevices(original).entries()) {
    const copiedDevice = copiedDevices[order]

    if (copiedDevice != null) {
      copiedDevice.style.transform = getComputedStyle(device).transform
    }
  }
}
