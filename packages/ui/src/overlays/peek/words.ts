import { keepBetween } from '../../device/keep-between'

export interface PeekPoint {
  x: number
  y: number
}

export interface PeekBlockSize {
  width: number
  height: number
}

export interface PeekWord {
  id: string
  text: string
  isLastOnLine: boolean
  place: number
}

export interface PeekLine {
  id: string
  words: PeekWord[]
}

interface PeekFocus {
  point: PeekPoint
  blockSize: PeekBlockSize
  lineHeight: number
}

interface SoftShape {
  id: string
  middle: number
  height: number
  strength: number
}

export interface PeekControlWords {
  hidden: string
  reveal: string
  hide: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    peek: PeekControlWords
  }
}

export const englishWords = {
  // Only heard, with a screen reader.
  hidden: 'Hidden',
  reveal: 'Reveal',
  hide: 'Hide',
}

// The drawing over hidden words knows how many letters a word has, and nothing
// about which letters they are.
export function describeSoftShapes(letterCount: number): SoftShape[] {
  const places = Array.from({ length: letterCount }).keys()

  return Array.from(places, function describeShape(place) {
    return {
      id: `letter-${place}`,
      middle: place + 0.5,
      height: LOWEST_SHAPE + ((place * 3) % 7) * 0.008,
      strength: FAINTEST_SHAPE + ((place * 3) % 8) * 0.06,
    }
  })
}

export function splitIntoLines(secret: string): PeekLine[] {
  const lines: PeekLine[] = []
  let earlierWords = 0

  for (const [lineIndex, lineText] of secret.split('\n').entries()) {
    const texts = lineText.split(' ').filter(function isNotEmpty(text) {
      return text != ''
    })

    const words: PeekWord[] = []

    for (const [wordIndex, text] of texts.entries()) {
      words.push({
        id: `word-${wordIndex}`,
        text,
        isLastOnLine: wordIndex == texts.length - 1,
        place: earlierWords + wordIndex,
      })
    }

    lines.push({ id: `line-${lineIndex}`, words })
    earlierWords += words.length
  }

  return lines
}

export function countWords(lines: PeekLine[]): number {
  let wordCount = 0

  for (const line of lines) {
    wordCount += line.words.length
  }

  return wordCount
}

// A plain space at the end of a word takes no room on the web.
export function writeWordWithSpace(word: PeekWord): string {
  if (word.isLastOnLine) {
    return word.text
  }

  return `${word.text}\u00a0`
}

// A card number or an English address keeps its order inside a right-to-left
// app. Only Hebrew and Arabic letters turn the line around.
export function readWordsDirection(words: string): 'ltr' | 'rtl' {
  const hasRightToLeftLetter = Array.from(words).some(
    function isHebrewOrArabic(letter) {
      return letter >= FIRST_HEBREW_LETTER && letter <= LAST_ARABIC_LETTER
    },
  )

  if (hasRightToLeftLetter) {
    return 'rtl'
  }

  return 'ltr'
}

// Measured from the middle of the words. The lens never looks past the first or
// the last letter, or above and below the lines.
export function readLensFocus({
  point,
  blockSize,
  lineHeight,
}: PeekFocus): PeekPoint {
  const farthestAcross = blockSize.width / 2
  const farthestDown = Math.max((blockSize.height - lineHeight) / 2, 0)

  return {
    x: keepWithin(point.x - blockSize.width / 2, farthestAcross),
    y: keepWithin(point.y - blockSize.height / 2, farthestDown),
  }
}

function keepWithin(distance: number, farthest: number): number {
  return keepBetween(distance, -farthest, farthest)
}

const LOWEST_SHAPE = 0.44
const FAINTEST_SHAPE = 0.5

const FIRST_HEBREW_LETTER = '\u0590'
const LAST_ARABIC_LETTER = '\u08ff'
