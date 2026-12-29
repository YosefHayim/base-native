import { sumOf } from './bill-splitter-shares'

export const BORDER_WIDTH = 12
// Even a person who pays nothing keeps a sliver, so every border can be taken.
export const THINNEST_SEGMENT = 8

const LETTER_WIDTH = 8.4
const SEGMENT_MARGIN = 12
const FLAG_LETTER_WIDTH = 7
const FLAG_GAP = 8

export interface SegmentPlace {
  start: number
  width: number
}

export interface SegmentWords {
  name: string
  initials: string
  amount: string
}

export interface ShownWords {
  name: string | null
  amount: string | null
  flag: string | null
}

interface Flag {
  personId: string
  words: string
  initials: string
  segmentMiddle: number
}

export interface PlacedFlag extends Flag {
  start: number
  width: number
}

export function readFreeWidth(barWidth: number, peopleCount: number): number {
  const bordersWidth = (peopleCount - 1) * BORDER_WIDTH
  const sliversWidth = peopleCount * THINNEST_SEGMENT

  return Math.max(1, barWidth - bordersWidth - sliversWidth)
}

export function placeSegments(
  shares: readonly number[],
  barWidth: number,
): SegmentPlace[] {
  const freeWidth = readFreeWidth(barWidth, shares.length)
  const total = Math.max(1, sumOf(shares))

  let nextStart = 0

  return shares.map(function placeSegment(share) {
    const start = nextStart
    const width = THINNEST_SEGMENT + (share / total) * freeWidth

    nextStart = start + width + BORDER_WIDTH

    return { start, width }
  })
}

// What does not fit in the segment goes into a flag above it.
export function pickShownWords(
  words: SegmentWords,
  segmentWidth: number,
): ShownWords {
  const name = pickShownName(words, segmentWidth)

  if (fitsInside(words.amount, segmentWidth)) {
    return { name, amount: words.amount, flag: null }
  }

  if (name == null) {
    return { name, amount: null, flag: `${words.initials} ${words.amount}` }
  }

  return { name, amount: null, flag: words.amount }
}

// A flag stands above its own segment. Where two would touch, they move apart.
export function placeFlags(
  flags: readonly Flag[],
  barWidth: number,
): PlacedFlag[] {
  const shownFlags = shortenCrowdedFlags(flags, barWidth)

  let firstFreeStart = 0

  const spreadToTheEnd = shownFlags.map(function standAfterTheLast(flag) {
    const width = readFlagWidth(flag)
    const start = Math.max(firstFreeStart, flag.segmentMiddle - width / 2)

    firstFreeStart = start + width + FLAG_GAP

    return { ...flag, start, width }
  })

  let lastFreeEnd = barWidth

  const spreadBack = spreadToTheEnd
    .reverse()
    .map(function standBeforeTheNext(flag) {
      const start = Math.min(flag.start, lastFreeEnd - flag.width)

      lastFreeEnd = start - FLAG_GAP

      return { ...flag, start }
    })

  return spreadBack.reverse()
}

// With many people on a phone there is only room for who it is.
function shortenCrowdedFlags(flags: readonly Flag[], barWidth: number) {
  const gapsWidth = (flags.length - 1) * FLAG_GAP
  const neededWidth = sumOf(flags.map(readFlagWidth)) + gapsWidth

  if (neededWidth <= barWidth) {
    return flags
  }

  return flags.map(function keepInitials(flag) {
    return { ...flag, words: flag.initials }
  })
}

function readFlagWidth(flag: Flag): number {
  return flag.words.length * FLAG_LETTER_WIDTH
}

export function readInitials(name: string): string {
  const firstWords = name.split(' ').slice(0, 2)

  return firstWords
    .map(function readFirstLetter(word) {
      return word.charAt(0).toUpperCase()
    })
    .join('')
}

function pickShownName({ name, initials }: SegmentWords, segmentWidth: number) {
  if (fitsInside(name, segmentWidth)) {
    return name
  }

  if (fitsInside(initials, segmentWidth)) {
    return initials
  }

  return null
}

function fitsInside(words: string, segmentWidth: number): boolean {
  return words.length * LETTER_WIDTH + SEGMENT_MARGIN <= segmentWidth
}
