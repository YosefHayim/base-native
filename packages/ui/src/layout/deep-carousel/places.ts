import { keepBetween } from '../../device/keep-between'
import { readSidewaysStep } from '../../overlays/panel-keys'

export interface CarouselRoom {
  frameWidth: number
  cardWidth: number
}

export interface CardPlace {
  // From the middle of the frame, towards the end side.
  shift: number
  scale: number
  turnDegrees: number
  opacity: number
  // How much of the background lies over a card that is further away.
  veil: number
}

interface SwipeEnd {
  startNumber: number
  // In cards. Above zero goes to the next one.
  movedCards: number
  // In cards per second.
  speed: number
  cardCount: number
}

interface KeyStep {
  key: string
  cardNumber: number
  cardCount: number
  isRightToLeft: boolean
}

// The card in front, the one behind it, the one behind that, and out of sight.
// The amounts in between lie on a straight line.
const depths = [
  { scale: 1, turnDegrees: 0, opacity: 1, veil: 0 },
  { scale: 0.86, turnDegrees: 9, opacity: 1, veil: 0.35 },
  { scale: 0.74, turnDegrees: 13, opacity: 1, veil: 0.62 },
  { scale: 0.66, turnDegrees: 15, opacity: 0, veil: 0.8 },
]

// How far each depth looks out from behind the front card: at most this share
// of a card, and never past the frame.
const PEEKS = [
  { ofCard: 0, ofRoom: 0 },
  { ofCard: 0.36, ofRoom: 0.6 },
  { ofCard: 0.6, ofRoom: 1 },
  { ofCard: 0.6, ofRoom: 1 },
]

export const FURTHEST_DISTANCE = depths.length - 1

const WIDEST_SHARE = 0.74
const FLUNG_CARDS_PER_SECOND = 1.2
const FAR_ENOUGH = 0.35
const PULL_PAST_THE_END = 0.2

// Room for the cards behind stays free on the narrowest phone too.
export function readCardWidth(wantedWidth: number, frameWidth: number): number {
  return Math.min(wantedWidth, frameWidth * WIDEST_SHARE)
}

// A whole distance: 0 is the card in front, -1 the one before it, 1 the next.
export function placeCard(
  distance: number,
  { frameWidth, cardWidth }: CarouselRoom,
): CardPlace {
  const depthNumber = Math.min(Math.abs(distance), FURTHEST_DISTANCE)
  const depth = depths[depthNumber]
  const peek = PEEKS[depthNumber]

  if (depth == null || peek == null) {
    throw new Error('A card can only be placed at a whole distance')
  }

  const side = Math.sign(distance)
  const freeRoom = (frameWidth - cardWidth) / 2
  const shownWidth = Math.min(
    peek.ofCard * cardWidth,
    peek.ofRoom * Math.max(freeRoom, 0),
  )
  const outerEdge = cardWidth / 2 + shownWidth

  return {
    ...depth,
    shift: side * (outerEdge - (depth.scale * cardWidth) / 2),
    turnDegrees: -side * depth.turnDegrees,
  }
}

export function keepInCards(cardNumber: number, cardCount: number): number {
  const lastCard = Math.max(cardCount - 1, 0)

  return keepBetween(cardNumber, 0, lastCard)
}

// At the first and the last card the finger feels that nothing follows.
export function followSwipe({
  startNumber,
  movedCards,
  cardCount,
}: Omit<SwipeEnd, 'speed'>): number {
  const place = startNumber + movedCards
  const lastPlace = keepInCards(place, cardCount)

  return lastPlace + (place - lastPlace) * PULL_PAST_THE_END
}

// A slow swipe has to go far. A quick one always turns one card.
export function readSwipedCard({
  startNumber,
  movedCards,
  speed,
  cardCount,
}: SwipeEnd): number {
  const isFlung =
    Math.abs(speed) >= FLUNG_CARDS_PER_SECOND &&
    Math.sign(speed) == Math.sign(movedCards)
  let turnedCards = Math.round(movedCards)

  if (turnedCards == 0 && (isFlung || Math.abs(movedCards) >= FAR_ENOUGH)) {
    turnedCards = Math.sign(movedCards)
  }

  return keepInCards(startNumber + turnedCards, cardCount)
}

// Null for a key that does something else.
export function readKeyedCard({
  key,
  cardNumber,
  cardCount,
  isRightToLeft,
}: KeyStep): number | null {
  if (key == 'Home') {
    return 0
  }

  if (key == 'End') {
    return keepInCards(cardCount - 1, cardCount)
  }

  const step = readSidewaysStep(key, isRightToLeft)

  if (step == 'forward') {
    return keepInCards(cardNumber + 1, cardCount)
  }

  if (step == 'back') {
    return keepInCards(cardNumber - 1, cardCount)
  }

  return null
}
