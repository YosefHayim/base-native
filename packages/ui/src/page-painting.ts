import { paintSign, type SignElement } from './page-painting-signs'

export interface PageCanvas {
  width: number
  height: number
  style: Record<string, string>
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
  font: string
  letterSpacing: string
  textBaseline: string
  imageSmoothingEnabled: boolean
  imageSmoothingQuality: string
  save: () => void
  restore: () => void
  beginPath: () => void
  clip: () => void
  fill: (path?: OutlinePath) => void
  stroke: (path?: OutlinePath) => void
  scale: (x: number, y: number) => void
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

interface PartBox {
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
  textContent: string | null
  // Only fields have words of their own.
  value?: string
  placeholder?: string
  // Only pictures have a size of their own.
  naturalWidth?: number
  naturalHeight?: number
  getBoundingClientRect: () => PartBox
}

interface PageToPaint {
  parts: readonly PagePart[]
  width: number
  height: number
  // How many pixels of the painting one pixel of the page gets.
  scale: number
  background: string
}

interface TextRange {
  setStart: (text: PagePart, place: number) => void
  setEnd: (text: PagePart, place: number) => void
  getBoundingClientRect: () => PartBox
}

declare const document: {
  createElement: (name: 'canvas') => PageCanvas
  createRange: () => TextRange
}

declare const window: { innerWidth: number; innerHeight: number }

declare function getComputedStyle(part: PagePart): Record<string, string>

// Every browser keeps its picture of the page to itself. So this paints the page
// once more from what the page says about itself: boxes, words, signs, pictures.
export function paintPage(page: PageToPaint): PageCanvas | null {
  const painting = document.createElement('canvas')
  const brush = painting.getContext('2d')

  if (brush == null) {
    return null
  }

  painting.width = Math.ceil(page.width * page.scale)
  painting.height = Math.ceil(page.height * page.scale)
  brush.fillStyle = page.background
  brush.fillRect(0, 0, painting.width, painting.height)
  brush.scale(page.scale, page.scale)

  for (const part of page.parts) {
    paintPart(part, brush)
  }

  return painting
}

function paintPart(part: PagePart, brush: PageBrush) {
  const box = part.getBoundingClientRect()

  if (isOutsideWindow(box)) {
    return
  }

  const style = getComputedStyle(part)

  if (style['display'] == 'none') {
    return
  }

  // An image of React Native is a clear picture on top of a painted box.
  if (part.localName == 'img') {
    paintPicture(part, box, brush)

    return
  }

  brush.save()
  brush.globalAlpha *= readLength(style['opacity'], 1)

  if (style['visibility'] != 'hidden') {
    paintOwnLook(part, { box, style, brush })
  }

  if (part.localName != 'svg') {
    paintChildren(part, style, brush)
  }

  brush.restore()
}

interface PartLook {
  box: PartBox
  style: Record<string, string>
  brush: PageBrush
}

function paintOwnLook(part: PagePart, look: PartLook) {
  const { box, brush } = look

  paintBox(look)

  switch (part.localName) {
    case 'svg':
      // The browser's own types for a sign differ from those of a box.
      paintSign(part as unknown as SignElement, brush)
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
  const borderWidth = readLength(style['borderTopWidth'], 0)
  const roundness = readLength(style['borderTopLeftRadius'], 0)
  const longestRoundness = Math.min(width, height) / 2

  brush.beginPath()
  brush.roundRect(
    left,
    top,
    width,
    height,
    Math.min(roundness, longestRoundness),
  )
  brush.fillStyle = style['backgroundColor'] ?? 'transparent'
  brush.fill()

  if (borderWidth > 0 && style['borderTopWidth'] == style['borderLeftWidth']) {
    brush.strokeStyle = style['borderTopColor'] ?? 'transparent'
    brush.lineWidth = borderWidth
    brush.stroke()
  } else {
    paintSingleBorders({ box, style, brush })
  }

  if (style['overflowX'] != 'visible') {
    brush.clip()
  }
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

function paintChildren(
  part: PagePart,
  style: Record<string, string>,
  brush: PageBrush,
) {
  const childParts: { child: PagePart; order: number }[] = []

  for (const child of part.childNodes) {
    if (child.nodeType == TEXT_NODE && style['visibility'] != 'hidden') {
      paintWords(child, style, brush)
    }

    if (child.nodeType == ELEMENT_NODE) {
      const order = readLength(getComputedStyle(child)['zIndex'], 0)

      childParts.push({ child, order })
    }
  }

  childParts.sort(function putUpperPartsLast(first, second) {
    return first.order - second.order
  })

  for (const { child } of childParts) {
    paintPart(child, brush)
  }
}

// The browser knows where it put each word. A line break is never inside one.
function paintWords(
  text: PagePart,
  style: Record<string, string>,
  brush: PageBrush,
) {
  const words = (text.textContent ?? '').split(' ')
  const range = document.createRange()
  let place = 0

  pickWordLook(style, brush)

  const { fontBoundingBoxAscent } = brush.measureText('x')

  for (const word of words) {
    const wordEnd = place + word.length

    if (word.trim() != '') {
      range.setStart(text, place)
      range.setEnd(text, wordEnd)

      const { left, top } = range.getBoundingClientRect()

      brush.fillText(
        writeWord(word, style['textTransform']),
        left,
        top + fontBoundingBoxAscent,
      )
    }

    place = wordEnd + 1
  }
}

function writeWord(word: string, change: string | undefined) {
  if (change == 'uppercase') {
    return word.toUpperCase()
  }

  return word
}

function paintWordsOfField(field: PagePart, { box, style, brush }: PartLook) {
  let words = field.value ?? ''

  if (words == '') {
    words = field.placeholder ?? ''
  }

  pickWordLook(style, brush)
  brush.textBaseline = 'middle'
  brush.fillText(
    words,
    box.left + readLength(style['paddingLeft'], 0),
    box.top + box.height / 2,
  )
  brush.textBaseline = 'alphabetic'
}

function pickWordLook(style: Record<string, string>, brush: PageBrush) {
  const { fontStyle, fontWeight, fontSize, fontFamily, letterSpacing } = style

  brush.font = `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`
  brush.letterSpacing = `${readLength(letterSpacing, 0)}px`
  brush.fillStyle = style['color'] ?? 'transparent'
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

function isOutsideWindow({ left, top, width, height }: PartBox) {
  // Parts without a size can still have children that are seen.
  if (width == 0 || height == 0) {
    return false
  }

  const isBeside = left >= window.innerWidth || left + width <= 0
  const isAboveOrBelow = top >= window.innerHeight || top + height <= 0

  return isBeside || isAboveOrBelow
}

// '12px' is 12, and words such as 'normal' or 'auto' mean the usual length.
export function readLength(written: string | undefined, usual: number) {
  const length = Number.parseFloat(written ?? '')

  if (Number.isNaN(length)) {
    return usual
  }

  return length
}

const ELEMENT_NODE = 1
const TEXT_NODE = 3
