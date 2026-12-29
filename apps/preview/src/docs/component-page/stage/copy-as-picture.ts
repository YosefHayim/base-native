interface PictureToTake {
  original: HTMLElement
  // Gets the copy, and is as large as the original.
  frame: HTMLElement
  // Where the frame is put.
  place: HTMLElement
}

// A copy that nobody can use and that no screen reader reads.
export function copyAsPicture({ original, frame, place }: PictureToTake) {
  const picture = original.cloneNode(true)

  if (picture instanceof HTMLElement == false) {
    return
  }

  const originalPlace = original.getBoundingClientRect()
  const placeInWindow = place.getBoundingClientRect()
  const scale = originalPlace.width / Math.max(1, original.offsetWidth)

  frame.setAttribute('aria-hidden', 'true')
  frame.setAttribute('inert', '')
  Object.assign(frame.style, {
    position: 'absolute',
    left: `${originalPlace.left - placeInWindow.left}px`,
    top: `${originalPlace.top - placeInWindow.top}px`,
    width: `${originalPlace.width}px`,
    height: `${originalPlace.height}px`,
    opacity: getComputedStyle(original).opacity,
  })
  Object.assign(picture.style, {
    position: 'absolute',
    inset: '0 auto auto 0',
    width: `${original.offsetWidth}px`,
    height: `${original.offsetHeight}px`,
    maxHeight: 'none',
    margin: '0',
    transform: `scale(${scale})`,
    transformOrigin: 'top left',
    animation: 'none',
  })

  const scrolledParts = listScrolledParts(original, picture)

  copyDrawings(original, picture)
  copyWindows(original, picture)
  frame.append(picture)
  place.append(frame)

  // Only what stands on the page can be scrolled.
  for (const { part, left, top } of scrolledParts) {
    part.scrollLeft = left
    part.scrollTop = top
  }
}

function listScrolledParts(original: HTMLElement, picture: HTMLElement) {
  const copiedParts = [...picture.querySelectorAll('div')]
  const originalParts = [...original.querySelectorAll('div')]

  const places = copiedParts.map(function readPlace(part, order) {
    const originalPart = originalParts[order]

    return {
      part,
      left: originalPart?.scrollLeft ?? 0,
      top: originalPart?.scrollTop ?? 0,
    }
  })

  return places.filter(function isScrolled({ left, top }) {
    return left != 0 || top != 0
  })
}

function copyDrawings(original: HTMLElement, picture: HTMLElement) {
  const drawings = [...original.querySelectorAll('canvas')]
  const copiedDrawings = [...picture.querySelectorAll('canvas')]

  for (const [order, copiedDrawing] of copiedDrawings.entries()) {
    const drawing = drawings[order]

    if (drawing != null && drawing.width > 0 && drawing.height > 0) {
      copiedDrawing.getContext('2d')?.drawImage(drawing, 0, 0)
    }
  }
}

// A copied window would load its page again and be white meanwhile, so the
// picture shows what stands in it now. A window that nobody sees yet stays
// empty: until it wakes up it holds the whole website, thousands of elements for
// nothing, and the picture of the component stands in front of it anyway.
function copyWindows(original: HTMLElement, picture: HTMLElement) {
  const windows = [...original.querySelectorAll('iframe')]
  const copiedWindows = [...picture.querySelectorAll('iframe')]

  for (const [order, copiedWindow] of copiedWindows.entries()) {
    const windowPage = readSeenPage(windows[order])
    const page = document.createElement('div')

    page.style.cssText = copiedWindow.style.cssText
    page.style.overflow = 'hidden'

    if (windowPage != null) {
      page.append(...windowPage.cloneNode(true).childNodes)
    }

    for (const script of page.querySelectorAll('script')) {
      script.remove()
    }

    copiedWindow.replaceWith(page)
  }
}

function readSeenPage(pageWindow: HTMLIFrameElement | undefined) {
  if (pageWindow == null || getComputedStyle(pageWindow).opacity == '0') {
    return null
  }

  return pageWindow.contentDocument?.body
}
