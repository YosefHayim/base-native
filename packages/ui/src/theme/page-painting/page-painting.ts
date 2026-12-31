import {
  type LooseNotes,
  narrowNotes,
  noteCard,
  noteContent,
} from './page-painting-loose'
import { paintSign, readLength, type SignElement } from './page-painting-signs'
import { paintWords, paintWordsOfField } from './page-painting-words'
import type { LoosePart } from './theme-scene'

export interface PageCanvas {
  width: number
  height: number
  getContext: (kind: '2d') => PageBrush | null
}

interface OutlinePath {
  addPath?: never
}

export interface PageBrush {
  fillStyle: string
  strokeStyle: string
  lineWidth: number
  globalAlpha: number
  // Older Safaris have none.
  filter?: string
  font: string
  letterSpacing: string
  textBaseline: string
  textAlign: string
  direction: string
  imageSmoothingEnabled: boolean
  imageSmoothingQuality: string
  save: () => void
  restore: () => void
  beginPath: () => void
  // The first one after beginPath only sets where the line starts.
  lineTo: (x: number, y: number) => void
  closePath: () => void
  clip: () => void
  fill: (path?: OutlinePath) => void
  stroke: (path?: OutlinePath) => void
  scale: (x: number, y: number) => void
  // Forgets all moves before it. transform goes on from them.
  setTransform: (
    ...matrix: [number, number, number, number, number, number]
  ) => void
  transform: (
    ...matrix: [number, number, number, number, number, number]
  ) => void
  clearRect: (...box: [number, number, number, number]) => void
  fillRect: (...box: [number, number, number, number]) => void
  roundRect: (...box: [number, number, number, number, number]) => void
  fillText: (words: string, x: number, y: number) => void
  measureText: (words: string) => { fontBoundingBoxAscent: number }
  // The whole picture into a box, or one box of it into another.
  drawImage: (picture: object, ...boxes: number[]) => void
}

export interface PartBox {
  left: number
  top: number
  width: number
  height: number
}

// A part of the page as the browser describes it.
export interface PagePart {
  nodeType: number
  localName: string
  childNodes: Iterable<PagePart>
  previousElementSibling: PagePart | null
  textContent: string | null
  // Only fields have a kind and words of their own.
  type?: string
  value?: string
  placeholder?: string
  scrollLeft?: number
  scrollTop?: number
  // Only details can be closed.
  open?: boolean
  // Only pictures have a size of their own.
  naturalWidth?: number
  naturalHeight?: number
  // Its size without any zoom. A sign has none.
  offsetWidth?: number
  offsetHeight?: number
  getBoundingClientRect: () => PartBox
}

interface PageToPaint {
  parts: readonly PagePart[]
  width: number
  height: number
  // How many pixels of the painting one pixel of the page gets.
  scale: number
  background: string
  // Every letter, sign, picture and card is added to this list. Then the painting
  // has only letters, signs and pictures, on a see-through ground.
  looseParts?: LoosePart[]
}

export interface PartLook {
  box: PartBox
  style: Record<string, string>
  brush: PageBrush
}

export interface WordLook {
  style: Record<string, string>
  brush: PageBrush
  zoom: number
}

declare const document: { createElement: (name: 'canvas') => PageCanvas }

declare const window: { innerWidth: number; innerHeight: number }

declare function getComputedStyle(part: PagePart): Record<string, string>

// Every browser keeps its picture of the page to itself. So this paints the page
// once more from what the page says about itself: boxes, words, signs, pictures.
// What nobody sees on the page, such as a password, must not be painted either.
export function paintPage(page: PageToPaint): PageCanvas | null {
  const painting = document.createElement('canvas')
  const brush = painting.getContext('2d')

  if (brush == null) {
    return null
  }

  painting.width = Math.ceil(page.width * page.scale)
  painting.height = Math.ceil(page.height * page.scale)

  let notes: LooseNotes | null = null

  if (page.looseParts == null) {
    brush.fillStyle = page.background
    brush.fillRect(0, 0, painting.width, painting.height)
  } else {
    const { width, height } = page

    notes = {
      parts: page.looseParts,
      seenBox: { left: 0, top: 0, width, height },
      seenCorner: 0,
    }
  }

  brush.scale(page.scale, page.scale)

  for (const part of page.parts) {
    paintPart(part, brush, notes)
  }

  return painting
}

function paintPart(
  part: PagePart,
  brush: PageBrush,
  outerNotes: LooseNotes | null,
) {
  const box = part.getBoundingClientRect()

  if (isOutsideWindow(box)) {
    return
  }

  const style = readStyle(part)
  const isBlurred = style['filter']?.includes('blur(') == true
  const canBlur = brush.filter != null

  if (isUnseen(style) || (isBlurred && canBlur == false)) {
    return
  }

  brush.save()
  brush.globalAlpha *= readLength(style['opacity'], 1)

  if (isBlurred) {
    brush.filter = style['filter'] ?? 'none'
  }

  const children = listSeenChildren(part, style)
  const zoom = measureZoom(part, box)
  const isVisible = style['visibility'] == 'visible'
  const corner = readCorner(placeInZoom(box, zoom), style) * zoom
  let notes = outerNotes

  if (notes != null && hidesWhatSticksOut(style)) {
    notes = narrowNotes(notes, box, corner)
  }

  if (isVisible && notes != null) {
    const border = readEvenBorder(style) * zoom

    noteCard({ box, style, brush }, { corner, border }, notes)
  }

  // A part in a small preview still tells its lengths as if it was large.
  brush.scale(zoom, zoom)

  if (isVisible) {
    const look = { box: placeInZoom(box, zoom), style, brush }

    if (notes == null) {
      paintBox(look)
    }

    cutAtBox(look)
    paintContent(part, look)
    paintOwnWords(children, { style, brush, zoom })
  }

  if (isVisible && notes != null) {
    noteContent(part, children, notes)
  }

  brush.scale(1 / zoom, 1 / zoom)
  paintChildren(children, brush, notes)
  brush.restore()
}

function hidesWhatSticksOut(style: Record<string, string>): boolean {
  return style['overflowX'] != 'visible' || style['overflowY'] != 'visible'
}

// How large a part is seen, compared to its own lengths. A turned part gets
// longer in one direction only, and that is no zoom.
function measureZoom(part: PagePart, { width, height }: PartBox): number {
  const { offsetWidth = 0, offsetHeight = 0 } = part

  if (offsetWidth == 0 || offsetHeight == 0) {
    return 1
  }

  const isUsualSize =
    Math.abs(width - offsetWidth) < 1 && Math.abs(height - offsetHeight) < 1
  const zoomAcross = width / offsetWidth
  const zoomDown = height / offsetHeight
  const isTurned = Math.abs(zoomAcross - zoomDown) > UNEVEN_ZOOM

  if (isUsualSize || isTurned || zoomAcross == 0) {
    return 1
  }

  return zoomAcross
}

function placeInZoom(box: PartBox, zoom: number): PartBox {
  return {
    left: box.left / zoom,
    top: box.top / zoom,
    width: box.width / zoom,
    height: box.height / zoom,
  }
}

// An image of React Native is a see-through picture after a box with the same
// picture. The box says how it looks.
function readStyle(part: PagePart): Record<string, string> {
  const style = getComputedStyle(part)
  const boxBefore = part.previousElementSibling

  if (part.localName != 'img' || style['opacity'] != '0' || boxBefore == null) {
    return style
  }

  const styleOfBox = getComputedStyle(boxBefore)

  if (styleOfBox['backgroundImage']?.startsWith('url')) {
    return styleOfBox
  }

  return style
}

function isUnseen(style: Record<string, string>): boolean {
  const { display, clip = 'auto', clipPath = 'none' } = style

  const isCutAway = CLIPS_THAT_HIDE.some(function hides(hidingClip) {
    return clipPath.startsWith(hidingClip)
  })

  const isGone = display == 'none' || style['opacity'] == '0'

  return isGone || clip != 'auto' || isCutAway || isBackOfCard(style)
}

// The 11th number of a matrix in space is below zero when a part looks away.
function isBackOfCard(style: Record<string, string>): boolean {
  const { backfaceVisibility, transform = '' } = style

  if (
    backfaceVisibility != 'hidden' ||
    transform.startsWith('matrix3d') == false
  ) {
    return false
  }

  return Number(transform.split(',')[10]) < 0
}

function paintContent(part: PagePart, look: PartLook) {
  const { box, brush } = look

  switch (part.localName) {
    case 'svg':
      // The browser's own types for a sign differ from those of a box.
      paintSign(part as unknown as SignElement, brush)
      break

    case 'img':
      paintPicture(part, box, brush)
      break

    case 'canvas':
    case 'video':
      brush.drawImage(part, box.left, box.top, box.width, box.height)
      break

    case 'input':
    case 'textarea':
      paintWordsOfField(part, look)
      break
  }
}

function paintBox({ box, style, brush }: PartLook) {
  const { left, top, width, height } = box
  const borderWidth = readEvenBorder(style)
  const corner = readCorner(box, style)

  brush.beginPath()
  brush.roundRect(left, top, width, height, corner)
  brush.fillStyle = style['backgroundColor'] ?? 'transparent'
  brush.fill()

  if (borderWidth > 0) {
    // A brush paints half of its width on each side of the line.
    brush.beginPath()
    brush.roundRect(
      left + borderWidth / 2,
      top + borderWidth / 2,
      Math.max(width - borderWidth, 0),
      Math.max(height - borderWidth, 0),
      Math.max(corner - borderWidth / 2, 0),
    )
    brush.strokeStyle = style['borderTopColor'] ?? 'transparent'
    brush.lineWidth = borderWidth
    brush.stroke()
  } else {
    paintSingleBorders({ box, style, brush })
  }
}

function cutAtBox({ box, style, brush }: PartLook) {
  if (hidesWhatSticksOut(style) == false) {
    return
  }

  const { left, top, width, height } = box
  const inset = readEvenBorder(style) / 2

  brush.beginPath()
  brush.roundRect(
    left + inset,
    top + inset,
    Math.max(width - inset * 2, 0),
    Math.max(height - inset * 2, 0),
    Math.max(readCorner(box, style) - inset, 0),
  )
  brush.clip()
}

// 0 when a box has no border, or not the same one on all sides.
function readEvenBorder(style: Record<string, string>): number {
  if (style['borderTopWidth'] != style['borderLeftWidth']) {
    return 0
  }

  return readLength(style['borderTopWidth'], 0)
}

function readCorner(box: PartBox, style: Record<string, string>): number {
  const roundness = readLength(style['borderTopLeftRadius'], 0)

  return Math.min(roundness, Math.min(box.width, box.height) / 2)
}

function paintSingleBorders({ box, style, brush }: PartLook) {
  const { left, top, width, height } = box
  const topWidth = readLength(style['borderTopWidth'], 0)
  const bottomWidth = readLength(style['borderBottomWidth'], 0)
  const leftWidth = readLength(style['borderLeftWidth'], 0)
  const rightWidth = readLength(style['borderRightWidth'], 0)

  brush.fillStyle = style['borderTopColor'] ?? 'transparent'
  brush.fillRect(left, top, width, topWidth)
  brush.fillStyle = style['borderBottomColor'] ?? 'transparent'
  brush.fillRect(left, top + height - bottomWidth, width, bottomWidth)
  brush.fillStyle = style['borderLeftColor'] ?? 'transparent'
  brush.fillRect(left, top, leftWidth, height)
  brush.fillStyle = style['borderRightColor'] ?? 'transparent'
  brush.fillRect(left + width - rightWidth, top, rightWidth, height)
}

function paintOwnWords(children: readonly PagePart[], look: WordLook) {
  for (const child of children) {
    if (child.nodeType == TEXT_NODE) {
      paintWords(child, look)
    }
  }
}

function paintChildren(
  children: readonly PagePart[],
  brush: PageBrush,
  notes: LooseNotes | null,
) {
  const childParts: { child: PagePart; order: number }[] = []

  for (const child of children) {
    if (child.nodeType == ELEMENT_NODE) {
      const order = readLength(getComputedStyle(child)['zIndex'], 0)

      childParts.push({ child, order })
    }
  }

  childParts.sort(function putUpperPartsLast(first, second) {
    return first.order - second.order
  })

  for (const { child } of childParts) {
    paintPart(child, brush, notes)
  }
}

function listSeenChildren(
  part: PagePart,
  style: Record<string, string>,
): PagePart[] {
  const children = [...part.childNodes]

  // A sign paints its own shapes.
  if (part.localName == 'svg' || style['contentVisibility'] == 'hidden') {
    return []
  }

  if (part.localName == 'details' && part.open == false) {
    return children.filter(function isHeading({ localName }) {
      return localName == 'summary'
    })
  }

  return children
}

// Fills its box and is cut where it is too long, as most pictures of a page are.
function paintPicture(picture: PagePart, box: PartBox, brush: PageBrush) {
  const { naturalWidth = 0, naturalHeight = 0 } = picture

  if (naturalWidth == 0 || naturalHeight == 0) {
    return
  }

  const zoom = Math.max(box.width / naturalWidth, box.height / naturalHeight)
  const seenWidth = box.width / zoom
  const seenHeight = box.height / zoom

  brush.drawImage(
    picture,
    (naturalWidth - seenWidth) / 2,
    (naturalHeight - seenHeight) / 2,
    seenWidth,
    seenHeight,
    box.left,
    box.top,
    box.width,
    box.height,
  )
}

export function isOutsideWindow({ left, top, width, height }: PartBox) {
  // Parts without a size can still have children that are seen.
  if (width == 0 || height == 0) {
    return false
  }

  const isBeside = left >= window.innerWidth || left + width <= 0
  const isAboveOrBelow = top >= window.innerHeight || top + height <= 0

  return isBeside || isAboveOrBelow
}

const ELEMENT_NODE = 1
const TEXT_NODE = 3
const UNEVEN_ZOOM = 0.1

// The usual ways to keep words for screen readers only.
const CLIPS_THAT_HIDE = ['inset(50%', 'inset(100%']
