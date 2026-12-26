// Room above the cards, so a card that lifts under the finger is not cut off.
export const TOP_ROOM = 10
export const POCKET_HEIGHT = 76

// The card at the back lies this much lower when the wallet is closed, so it
// too has a way up.
const CLOSED_DROP = 12
const LEAST_STRIP = 42
const FOLDED_STRIP = 11
// The folded card in front sinks deeper, so no words of it show in the notch.
const FRONT_FOLDED_STRIP = 5
const OPEN_GAP = 8
const SHRINK_BY_DEPTH = 0.016
const DEEPEST_SHRINK = 6

const FAR_ENOUGH_DOWN = 56
const FLICK_DISTANCE = 16
const FLICK_PIXELS_PER_MILLISECOND = 0.5
const FURTHEST_UP = -6
const UPWARD_SHARE = 0.2

interface WalletCards {
  cardCount: number
  cardHeight: number
}

export interface CardPlace {
  top: number
  scale: number
}

interface CardPosition extends WalletCards {
  cardIndex: number
  // -1 when no card is out.
  raisedIndex: number
}

interface PullRelease {
  movedDown: number
  milliseconds: number
}

// The height of the wallet is the same open and closed, so the page under it
// never jumps.
export function measureWallet({ cardCount, cardHeight }: WalletCards) {
  if (cardCount == 0) {
    return { strip: 0, pocketTop: TOP_ROOM, height: TOP_ROOM + POCKET_HEIGHT }
  }

  const heightWhenClosed = CLOSED_DROP + cardCount * LEAST_STRIP
  const foldedHeight = (cardCount - 1) * FOLDED_STRIP
  const heightWhenOpen = cardHeight + OPEN_GAP + foldedHeight
  const stackHeight = Math.max(heightWhenClosed, heightWhenOpen)
  const pocketTop = TOP_ROOM + stackHeight

  return {
    strip: (stackHeight - CLOSED_DROP) / cardCount,
    pocketTop,
    height: pocketTop + POCKET_HEIGHT,
  }
}

export function placeClosedCard({
  cardIndex,
  cardCount,
  cardHeight,
}: CardPosition): CardPlace {
  const { strip } = measureWallet({ cardCount, cardHeight })
  const cardsInFront = cardCount - 1 - cardIndex

  return {
    top: TOP_ROOM + CLOSED_DROP + cardIndex * strip,
    scale: shrinkByDepth(cardsInFront),
  }
}

export function placeOpenCard({
  cardIndex,
  raisedIndex,
  cardCount,
  cardHeight,
}: CardPosition): CardPlace {
  if (cardIndex == raisedIndex) {
    return { top: TOP_ROOM, scale: 1 }
  }

  const { pocketTop } = measureWallet({ cardCount, cardHeight })
  let foldedCardsInFront = cardCount - 1 - cardIndex

  if (raisedIndex > cardIndex) {
    foldedCardsInFront = foldedCardsInFront - 1
  }

  const heightAbovePocket =
    FRONT_FOLDED_STRIP + foldedCardsInFront * FOLDED_STRIP

  return {
    top: pocketTop - heightAbovePocket,
    scale: shrinkByDepth(foldedCardsInFront),
  }
}

function shrinkByDepth(cardsInFront: number): number {
  return 1 - Math.min(cardsInFront, DEEPEST_SHRINK) * SHRINK_BY_DEPTH
}

// Down the card stays under the finger. Up it has nowhere to go, so it gives a
// little and holds.
export function readPull(movedDown: number): number {
  if (movedDown >= 0) {
    return movedDown
  }

  return Math.max(movedDown * UPWARD_SHARE, FURTHEST_UP)
}

export function isPutBack({ movedDown, milliseconds }: PullRelease): boolean {
  if (movedDown >= FAR_ENOUGH_DOWN) {
    return true
  }

  const speed = movedDown / Math.max(milliseconds, 1)

  return movedDown >= FLICK_DISTANCE && speed >= FLICK_PIXELS_PER_MILLISECOND
}
