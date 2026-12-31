import { SECONDS_IN_MINUTE } from '../dates-and-times/time-units'
import { countSpokenWords } from './teleprompter-word-count'

export interface PromptParagraph {
  id: string
  text: string
  wordCount: number
  // How many words are spoken before this paragraph.
  startsAtWord: number
}

interface TextChange {
  place: number
  paragraphsBefore: readonly PromptParagraph[]
  paragraphs: readonly PromptParagraph[]
}

interface PaceLimits {
  min: number
  max: number
}

interface TimePassed {
  // How many words are spoken, with a part of the one on its way.
  place: number
  seconds: number
  wordsPerMinute: number
  wordCount: number
}

interface TextOnScreen {
  paragraphs: readonly PromptParagraph[]
  // Pixels of each paragraph, together with the gap below it.
  heights: ReadonlyMap<string, number>
}

interface PlaceOnScreen extends TextOnScreen {
  place: number
  lineHeight: number
}

interface OffsetOnScreen extends TextOnScreen {
  offset: number
  lineHeight: number
}

interface PlaceKey {
  key: string
  place: number
  wordCount: number
  isRightToLeft: boolean
}

const WORDS_PER_KEY = 5
const WORDS_PER_PAGE_KEY = 50
const MEASURING_ROOM = 1

// Every line break starts a paragraph, and empty lines are only air.
export function splitParagraphs(text: string): PromptParagraph[] {
  const paragraphs: PromptParagraph[] = []
  let startsAtWord = 0

  for (const [position, line] of text.split('\n').entries()) {
    const wordCount = countSpokenWords(line)

    if (wordCount > 0) {
      paragraphs.push({
        id: `paragraph-${position}`,
        text: line.trim(),
        wordCount,
        startsAtWord,
      })
      startsAtWord += wordCount
    }
  }

  return paragraphs
}

// What is already read and stays the same keeps the place. A change above the
// place goes back to where it begins, so another text starts at its beginning.
export function findPlaceInNewText({
  place,
  paragraphsBefore,
  paragraphs,
}: TextChange): number {
  let unchangedWords = 0

  for (const [position, paragraph] of paragraphs.entries()) {
    if (paragraphsBefore[position]?.text != paragraph.text) {
      break
    }

    unchangedWords += paragraph.wordCount
  }

  return Math.min(place, unchangedWords)
}

export function countAllWords(paragraphs: readonly PromptParagraph[]): number {
  let wordCount = 0

  for (const paragraph of paragraphs) {
    wordCount += paragraph.wordCount
  }

  return wordCount
}

// The promise of the thumb wheel: at 120 words per minute, exactly two words
// pass in every second, whatever the lines look like. It stops after the last.
export function readOn({
  place,
  seconds,
  wordsPerMinute,
  wordCount,
}: TimePassed): number {
  const spokenWords = (seconds * wordsPerMinute) / SECONDS_IN_MINUTE

  return keepInText(place + spokenWords, wordCount)
}

// The wheel goes by steps, but the pace of an app is never rounded to one.
export function keepInPace(
  wordsPerMinute: number,
  { min, max }: PaceLimits,
): number {
  return Math.min(Math.max(wordsPerMinute, min), max)
}

export function countSecondsLeft({
  place,
  wordsPerMinute,
  wordCount,
}: Omit<TimePassed, 'seconds'>): number {
  return ((wordCount - place) * SECONDS_IN_MINUTE) / wordsPerMinute
}

// How far the text is pulled up, so that the word being spoken is on the
// reading line. The last line stays there and never leaves the screen.
export function readOffset({
  place,
  paragraphs,
  heights,
  lineHeight,
}: PlaceOnScreen): number {
  let heightAbove = 0

  for (const paragraph of paragraphs) {
    const height = heights.get(paragraph.id) ?? 0
    const spokenWords = place - paragraph.startsAtWord

    if (spokenWords <= paragraph.wordCount) {
      heightAbove += (spokenWords / paragraph.wordCount) * height
      break
    }

    heightAbove += height
  }

  return heightAbove * readTravelShare({ paragraphs, heights, lineHeight })
}

// The other way around, for a finger that pulls the text.
export function readPlaceAtOffset({
  offset,
  paragraphs,
  heights,
  lineHeight,
}: OffsetOnScreen): number {
  const share = readTravelShare({ paragraphs, heights, lineHeight })
  let heightLeft = offset / share

  if (share == 0 || heightLeft <= 0) {
    return 0
  }

  for (const paragraph of paragraphs) {
    const height = heights.get(paragraph.id) ?? 0

    if (heightLeft <= height) {
      const spokenShare = heightLeft / height

      return paragraph.startsAtWord + spokenShare * paragraph.wordCount
    }

    heightLeft -= height
  }

  return countAllWords(paragraphs)
}

// The first line starts on the reading line and the last one ends on it, so the
// text travels one line less than it is high.
function readTravelShare({
  paragraphs,
  heights,
  lineHeight,
}: TextOnScreen & { lineHeight: number }): number {
  let textHeight = 0

  for (const { id } of paragraphs) {
    textHeight += heights.get(id) ?? 0
  }

  if (textHeight <= lineHeight) {
    return 0
  }

  return (textHeight - lineHeight) / textHeight
}

// With less motion wanted, the text stands still and then moves a whole line.
// Every paragraph starts its own lines, because the gap above it is smaller.
export function stopAtLine({
  offset,
  paragraphs,
  heights,
  lineHeight,
}: OffsetOnScreen): number {
  // A browser can measure a line a fraction of a pixel too high.
  const reachedOffset = offset + MEASURING_ROOM
  let lineStart = 0
  let paragraphStart = 0

  for (const { id } of paragraphs) {
    if (paragraphStart > reachedOffset) {
      return lineStart
    }

    const height = heights.get(id) ?? 0
    const lineCount = Math.floor((height + MEASURING_ROOM) / lineHeight)
    const passedLines = Math.floor(
      (reachedOffset - paragraphStart) / lineHeight,
    )
    const currentLine = Math.max(Math.min(passedLines, lineCount - 1), 0)

    lineStart = paragraphStart + currentLine * lineHeight
    paragraphStart += height
  }

  return lineStart
}

export function readPlaceAfterKey({
  key,
  place,
  wordCount,
  isRightToLeft,
}: PlaceKey): number | null {
  let forwardKey = 'ArrowRight'
  let backwardKey = 'ArrowLeft'

  if (isRightToLeft) {
    forwardKey = 'ArrowLeft'
    backwardKey = 'ArrowRight'
  }

  switch (key) {
    case forwardKey:
    case 'ArrowUp':
      return keepInText(place + WORDS_PER_KEY, wordCount)

    case backwardKey:
    case 'ArrowDown':
      return keepInText(place - WORDS_PER_KEY, wordCount)

    case 'PageUp':
      return keepInText(place + WORDS_PER_PAGE_KEY, wordCount)

    case 'PageDown':
      return keepInText(place - WORDS_PER_PAGE_KEY, wordCount)

    case 'Home':
      return 0

    case 'End':
      return wordCount

    default:
      return null
  }
}

export function keepInText(place: number, wordCount: number): number {
  return Math.min(Math.max(place, 0), wordCount)
}
