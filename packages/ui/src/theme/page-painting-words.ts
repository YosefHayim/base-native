import {
  isOutsideWindow,
  type PageBrush,
  type PagePart,
  type PartBox,
  type PartLook,
  type WordLook,
} from './page-painting'
import { readLength } from './page-painting-signs'

interface TextRange {
  setStart: (text: PagePart, place: number) => void
  setEnd: (text: PagePart, place: number) => void
  getBoundingClientRect: () => PartBox
}

declare const document: { createRange: () => TextRange }

type PartStyle = Record<string, string>

// A browser takes a while to find the place of a word. So a long text is first
// looked through in groups of words, and only the seen ones are painted.
export function paintWords(text: PagePart, look: WordLook) {
  const words = (text.textContent ?? '').split(' ')
  const groupCount = Math.ceil(words.length / WORDS_IN_GROUP)
  const range = document.createRange()
  let place = 0

  pickWordLook(look.style, look.brush)

  for (const order of Array(groupCount).keys()) {
    const start = order * WORDS_IN_GROUP
    const group = words.slice(start, start + WORDS_IN_GROUP)
    const groupEnd = place + group.join(' ').length

    range.setStart(text, place)
    range.setEnd(text, groupEnd)

    if (isOutsideWindow(range.getBoundingClientRect()) == false) {
      paintGroup({ text, words: group, place }, look)
    }

    place = groupEnd + 1
  }
}

const WORDS_IN_GROUP = 40

interface WordGroup {
  text: PagePart
  words: readonly string[]
  // Where it starts in the text.
  place: number
}

// The browser knows where it put each word. A line break is never inside one.
function paintGroup(group: WordGroup, { style, brush, zoom }: WordLook) {
  const { text } = group
  const { fontBoundingBoxAscent } = brush.measureText('x')
  const range = document.createRange()
  let { place } = group

  for (const word of group.words) {
    const wordEnd = place + word.length

    range.setStart(text, place)
    range.setEnd(text, wordEnd)

    const { left, top, width } = range.getBoundingClientRect()

    // Words that are not on the page, such as answers in a closed list, have no
    // place there either.
    if (word.trim() != '' && width > 0) {
      brush.fillText(
        writeWord(word, style),
        left / zoom,
        top / zoom + fontBoundingBoxAscent,
      )
    }

    place = wordEnd + 1
  }
}

function writeWord(word: string, style: PartStyle): string {
  if (isWrittenInDots(style)) {
    return writeDots(word)
  }

  if (style['textTransform'] == 'uppercase') {
    return word.toUpperCase()
  }

  return word
}

export function paintWordsOfField(
  field: PagePart,
  { box, style, brush }: PartLook,
) {
  const { scrollLeft = 0 } = field
  const lineHeight = readLineHeight(style)
  const firstMiddle = findMiddleOfFirstLine(field, box, style)
  const start = findStartOfWords(box, style)
  const lines = readWordsOfField(field, style).split('\n')

  pickWordLook(style, brush)
  brush.textBaseline = 'middle'
  brush.direction = style['direction'] ?? 'ltr'
  brush.textAlign = style['textAlign'] ?? 'start'

  for (const [order, line] of lines.entries()) {
    brush.fillText(line, start - scrollLeft, firstMiddle + order * lineHeight)
  }
}

// Only what people read in the field. A password never leaves it as words.
function readWordsOfField(field: PagePart, style: PartStyle): string {
  const { type = '', value = '', placeholder = '' } = field

  if (KINDS_WITH_WORDS.includes(type) == false) {
    return ''
  }

  if (value == '') {
    return placeholder
  }

  if (type == 'password' || isWrittenInDots(style)) {
    return writeDots(value)
  }

  return value
}

function isWrittenInDots(style: PartStyle): boolean {
  const { webkitTextSecurity = 'none' } = style

  return webkitTextSecurity != 'none'
}

function writeDots(words: string): string {
  return '•'.repeat(words.length)
}

function findStartOfWords(box: PartBox, style: PartStyle): number {
  const { textAlign, direction } = style
  const isRightToLeft = direction == 'rtl'

  const startsAtRight =
    textAlign == 'right' ||
    (textAlign == 'start' && isRightToLeft) ||
    (textAlign == 'end' && isRightToLeft == false)

  if (textAlign == 'center') {
    return box.left + box.width / 2
  }

  if (startsAtRight) {
    return box.left + box.width - readLength(style['paddingRight'], 0)
  }

  return box.left + readLength(style['paddingLeft'], 0)
}

function findMiddleOfFirstLine(
  field: PagePart,
  box: PartBox,
  style: PartStyle,
): number {
  const { type, scrollTop = 0 } = field

  if (type != 'textarea') {
    return box.top + box.height / 2
  }

  const firstLineTop = box.top + readLength(style['paddingTop'], 0) - scrollTop

  return firstLineTop + readLineHeight(style) / 2
}

function readLineHeight(style: PartStyle): number {
  const fontSize = readLength(style['fontSize'], 16)

  return readLength(style['lineHeight'], fontSize * USUAL_LINE_HEIGHT)
}

function pickWordLook(style: PartStyle, brush: PageBrush) {
  const { fontStyle, fontWeight, fontSize, fontFamily, letterSpacing } = style

  brush.font = `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`
  brush.letterSpacing = `${readLength(letterSpacing, 0)}px`
  brush.fillStyle = style['color'] ?? 'transparent'
}

const USUAL_LINE_HEIGHT = 1.2

// A checkbox, a slider or a file has a value too, but nobody reads it there.
const KINDS_WITH_WORDS = [
  'text',
  'search',
  'email',
  'tel',
  'url',
  'number',
  'password',
  'textarea',
]
