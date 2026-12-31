import { keepBetween } from '../../device/keep-between'

export interface PeekPlace {
  left: number
  top: number
  width: number
  height: number
}

export interface ScreenSize {
  width: number
  height: number
}

interface CardRequest {
  chip: PeekPlace
  cardHeight: number
  screen: ScreenSize
}

interface QuoteParts {
  before: string
  marked: string
  after: string
}

const CARD_WIDTH = 320
const SCREEN_MARGIN = 12
const GAP_TO_CHIP = 8

export function readCardWidth(screenWidth: number): number {
  return Math.min(CARD_WIDTH, screenWidth - SCREEN_MARGIN * 2)
}

export function placeCard({
  chip,
  cardHeight,
  screen,
}: CardRequest): PeekPlace {
  const width = readCardWidth(screen.width)
  const chipMiddle = chip.left + chip.width / 2
  const chipBottom = chip.top + chip.height

  const lastLeft = screen.width - SCREEN_MARGIN - width
  const lastTop = screen.height - SCREEN_MARGIN - cardHeight

  // A screen too small for the card keeps the card's start in sight.
  const farthestLeft = Math.max(lastLeft, SCREEN_MARGIN)
  const farthestTop = Math.max(lastTop, SCREEN_MARGIN)

  const topBelow = chipBottom + GAP_TO_CHIP
  const topAbove = chip.top - GAP_TO_CHIP - cardHeight

  const hasRoomBelow = topBelow <= lastTop
  const hasMoreRoomBelow = screen.height - chipBottom >= chip.top
  const left = keepBetween(chipMiddle - width / 2, SCREEN_MARGIN, farthestLeft)

  if (hasRoomBelow || hasMoreRoomBelow) {
    const top = keepBetween(topBelow, SCREEN_MARGIN, farthestTop)

    return { left, top, width, height: cardHeight }
  }

  const top = keepBetween(topAbove, SCREEN_MARGIN, farthestTop)

  return { left, top, width, height: cardHeight }
}

export function isOnScreen(chip: PeekPlace, screen: ScreenSize): boolean {
  const isBelowTheTop = chip.top + chip.height > 0
  const isAboveTheBottom = chip.top < screen.height

  return isBelowTheTop && isAboveTheBottom
}

export function splitQuote(
  quote: string,
  markedWords: string | undefined,
): QuoteParts {
  if (markedWords == null || quote.includes(markedWords) == false) {
    return { before: quote, marked: '', after: '' }
  }

  const start = quote.indexOf(markedWords)
  const end = start + markedWords.length

  return {
    before: quote.slice(0, start),
    marked: markedWords,
    after: quote.slice(end),
  }
}
