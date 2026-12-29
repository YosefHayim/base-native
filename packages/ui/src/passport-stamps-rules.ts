import { pickTrait, readTraitShare } from './avatar-traits'

export type StampShape = 'circle' | 'oval' | 'box' | 'hexagon' | 'triangle'

// Brand is the ink of your design, the others are real stamp inks.
export type InkColor = 'blue' | 'red' | 'green' | 'violet' | 'brand'

export interface PassportStamp {
  // Decides the angle, the place on the page and the wear of the ink.
  id: string
  place: string
  date: string
  // A country, a club or a season.
  region?: string
  // Read when somebody presses the stamp.
  note?: string
  shape?: StampShape
  ink?: InkColor
}

interface StampLie {
  turn: number
  // In percent of the stamp's own width.
  shiftAcross: number
  shiftDown: number
}

interface WordsRoom {
  width: number
  largest: number
  smallest: number
  mostLines: 1 | 2
}

interface FittedWords {
  lines: readonly string[]
  fontSize: number
}

export const STAMPS_ON_A_PAGE = 6

const SHAPES: readonly StampShape[] = [
  'circle',
  'box',
  'hexagon',
  'oval',
  'triangle',
]
const INK_COLORS: readonly InkColor[] = [
  'blue',
  'red',
  'green',
  'violet',
  'brand',
]

const MOST_TURN = 15
const MOST_SHIFT_ACROSS = 5
const MOST_SHIFT_DOWN = 4

// Below this part of the largest size, two lines read better than one.
const SMALL_FOR_ONE_LINE = 0.65
// Two lines share the height of one, between the lines above and below them.
const LARGEST_ON_TWO_LINES = 0.7

const MOST_LETTERS_IN_RING = 20
// The end of the Latin letters. Arabic letters hold hands and Hebrew runs the
// other way, so those words stay on a straight line.
const FIRST_LETTER_AFTER_LATIN = 0x0250
const FIRST_WIDE_LETTER = 0x1100

export function pickShape({ id, shape }: PassportStamp): StampShape {
  if (shape != null) {
    return shape
  }

  const choice = pickTrait({
    personName: id,
    trait: 'shape',
    choiceCount: SHAPES.length,
  })

  return SHAPES[choice] ?? 'circle'
}

export function pickInk({ id, ink }: PassportStamp): InkColor {
  if (ink != null) {
    return ink
  }

  const choice = pickTrait({
    personName: id,
    trait: 'ink',
    choiceCount: INK_COLORS.length,
  })

  return INK_COLORS[choice] ?? 'blue'
}

// Nobody stamps quite straight. The same stamp always lies in the same way.
export function readStampLie(id: string): StampLie {
  return {
    turn: spread(id, 'turn', MOST_TURN),
    shiftAcross: spread(id, 'across', MOST_SHIFT_ACROSS),
    shiftDown: spread(id, 'down', MOST_SHIFT_DOWN),
  }
}

// From minus the most to the most.
function spread(id: string, trait: string, most: number): number {
  const share = readTraitShare(id, trait)

  return Math.round((share * 2 - 1) * most * 10) / 10
}

// An empty passport still has its first page.
export function countPages(stampCount: number): number {
  return Math.max(1, Math.ceil(stampCount / STAMPS_ON_A_PAGE))
}

export function findPageOfStamp(stampIndex: number): number {
  return Math.floor(stampIndex / STAMPS_ON_A_PAGE)
}

export function listStampsOnPage(
  stamps: readonly PassportStamp[],
  page: number,
): readonly PassportStamp[] {
  const first = page * STAMPS_ON_A_PAGE

  return stamps.slice(first, first + STAMPS_ON_A_PAGE)
}

export function listNewStamps(
  seenIds: readonly string[],
  stamps: readonly PassportStamp[],
): readonly PassportStamp[] {
  return stamps.filter(function isNew(stamp) {
    return seenIds.includes(stamp.id) == false
  })
}

// Everything that is on the stamp, also what was too long to print whole.
export function describeStamp({ place, region, date }: PassportStamp): string {
  const facts = [place, region, date].filter(function isWritten(fact) {
    return fact != null && fact != ''
  })

  return facts.join(', ')
}

export function canStandInRing(words: string): boolean {
  const letters = [...words]

  const areLatin = letters.every(function isLatin(letter) {
    return readLetterCode(letter) < FIRST_LETTER_AFTER_LATIN
  })

  return (
    areLatin && letters.length > 0 && letters.length <= MOST_LETTERS_IN_RING
  )
}

// Prints words as large as the room allows, on two lines when that reads better.
// Words that would become too small to read are cut.
export function fitWords(words: string, room: WordsRoom): FittedWords {
  const { width, largest, smallest, mostLines } = room
  const plainWords = words.trim()
  let lines = [plainWords]
  let largestSize = largest

  const sizeOnOneLine = width / measureWords(plainWords)

  if (mostLines == 2 && sizeOnOneLine < largest * SMALL_FOR_ONE_LINE) {
    lines = splitInTwo(plainWords)
  }

  if (lines.length == 2) {
    largestSize = largest * LARGEST_ON_TWO_LINES
  }

  const widths = lines.map(measureWords)
  const fontSize = Math.min(largestSize, width / Math.max(...widths))

  if (fontSize >= smallest) {
    return { lines, fontSize: Math.round(fontSize * 10) / 10 }
  }

  const cutLines = lines.map(function cut(line) {
    return cutToWidth(line, width / smallest)
  })

  return { lines: cutLines, fontSize: smallest }
}

// At the space that leaves two lines of the most equal length.
function splitInTwo(words: string): string[] {
  const parts = words.split(' ')
  let bestLines = [words]
  let shortestWidth = measureWords(words)

  for (const index of parts.keys()) {
    const firstLine = parts.slice(0, index).join(' ')
    const secondLine = parts.slice(index).join(' ')
    const width = Math.max(measureWords(firstLine), measureWords(secondLine))

    if (index > 0 && width < shortestWidth) {
      bestLines = [firstLine, secondLine]
      shortestWidth = width
    }
  }

  return bestLines
}

function cutToWidth(line: string, width: number): string {
  if (measureWords(line) <= width) {
    return line
  }

  const widthForLetters = width - 1
  let keptLetters = ''

  for (const letter of line) {
    if (measureWords(keptLetters + letter) > widthForLetters) {
      break
    }

    keptLetters += letter
  }

  return `${keptLetters.trim()}…`
}

// In parts of the font size, a little on the safe side.
export function measureWords(words: string): number {
  let width = 0

  for (const letter of words) {
    width += measureLetter(letter)
  }

  return width
}

export function measureLetter(letter: string): number {
  if (readLetterCode(letter) >= FIRST_WIDE_LETTER) {
    return 1.02
  }

  if (' .,:;!|IJ'.includes(letter)) {
    return 0.36
  }

  if ('MW'.includes(letter)) {
    return 0.95
  }

  return 0.72
}

function readLetterCode(letter: string): number {
  return letter.codePointAt(0) ?? 0
}
