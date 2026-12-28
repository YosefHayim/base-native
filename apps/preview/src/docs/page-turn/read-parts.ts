import type { Part } from './moving-parts'

const DRAWN_TAGS = ['svg', 'img', 'canvas', 'video', 'input', 'textarea']
const NO_COLOR = 'rgba(0, 0, 0, 0)'

// Up to this height a filled shape is one part, such as a button. A larger one
// is a card with parts in it.
const TALLEST_BLOCK = 60
const SMALLEST_PART = 3

// A picture above this size would be one heavy grey slab, so it is a card too.
const LARGEST_GREY_PICTURE = 120

// Letters fill about this much of their line.
const LETTERS_IN_LINE = 0.62
const LETTER_CORNER = 6

interface Reading {
  parts: Part[]
  // What is scrolled or cut away doesn't count.
  seenArea: DOMRect
  // How much smaller the screen is drawn than it was laid out.
  scale: number
}

// The shapes that somebody sees in this element, from top to bottom.
export function readParts(element: HTMLElement, seenArea: DOMRect): Part[] {
  const place = element.getBoundingClientRect()
  const scale = place.width / Math.max(1, element.offsetWidth)
  const reading: Reading = { parts: [], seenArea, scale }

  readElement(element, reading)

  return reading.parts
}

function readElement(element: Element, reading: Reading) {
  const look = getComputedStyle(element)

  if (look.visibility == 'hidden' || Number(look.opacity) < 0.05) {
    return
  }

  if (DRAWN_TAGS.includes(element.tagName.toLowerCase())) {
    addPart({ kind: pickKindOfPicture(element), element, look, reading })

    return
  }

  if (hasOwnSurface(look)) {
    const { width, height } = element.getBoundingClientRect()
    const isLow = height <= TALLEST_BLOCK * reading.scale
    const isNarrow = width <= TALLEST_BLOCK * reading.scale

    if (isLow || isNarrow) {
      addPart({ kind: 'block', element, look, reading })

      return
    }

    addPart({ kind: 'frame', element, look, reading })
  }

  for (const child of element.childNodes) {
    if (child instanceof Element) {
      readElement(child, reading)
    }

    if (child.nodeType == Node.TEXT_NODE && child.textContent != '') {
      addLines(child, reading)
    }
  }
}

function pickKindOfPicture(picture: Element): Part['kind'] {
  const { width, height } = picture.getBoundingClientRect()

  if (width > LARGEST_GREY_PICTURE && height > LARGEST_GREY_PICTURE) {
    return 'frame'
  }

  return 'block'
}

interface ShapeToAdd {
  kind: Part['kind']
  element: Element
  look: CSSStyleDeclaration
  reading: Reading
}

function addPart({ kind, element, look, reading }: ShapeToAdd) {
  const seenPlace = cutToSeenArea(element.getBoundingClientRect(), reading)

  if (seenPlace == null) {
    return
  }

  const { seenArea, scale } = reading
  const fillsScreen =
    seenPlace.width > seenArea.width * 0.97 &&
    seenPlace.height > seenArea.height * 0.9

  // The ground of the app is not a part of the component.
  if (kind == 'frame' && fillsScreen) {
    return
  }

  const corner = Number.parseFloat(look.borderTopLeftRadius) * scale

  reading.parts.push({
    kind,
    x: seenPlace.x,
    y: seenPlace.y,
    width: seenPlace.width,
    height: seenPlace.height,
    corner: Math.min(corner, seenPlace.width / 2, seenPlace.height / 2),
  })
}

function addLines(words: Node, reading: Reading) {
  const range = document.createRange()

  range.selectNodeContents(words)

  for (const line of range.getClientRects()) {
    const seenPlace = cutToSeenArea(line, reading)

    if (seenPlace != null) {
      const height = seenPlace.height * LETTERS_IN_LINE

      reading.parts.push({
        kind: 'block',
        x: seenPlace.x,
        y: seenPlace.y + (seenPlace.height - height) / 2,
        width: seenPlace.width,
        height,
        corner: Math.min(LETTER_CORNER * reading.scale, height / 2),
      })
    }
  }
}

function cutToSeenArea(place: DOMRect, { seenArea }: Reading) {
  const left = Math.max(place.left, seenArea.left)
  const top = Math.max(place.top, seenArea.top)
  const right = Math.min(place.right, seenArea.right)
  const bottom = Math.min(place.bottom, seenArea.bottom)

  if (right - left < SMALLEST_PART || bottom - top < SMALLEST_PART) {
    return null
  }

  return new DOMRect(left, top, right - left, bottom - top)
}

function hasOwnSurface(look: CSSStyleDeclaration) {
  return (
    look.backgroundColor != NO_COLOR ||
    look.backgroundImage != 'none' ||
    Number.parseFloat(look.borderTopWidth) > 0
  )
}
