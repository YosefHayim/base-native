interface CardInStack {
  index: number
  isOpen: boolean
  cardHeight: number
}

interface CardPlace {
  top: number
  scale: number
  opacity: number
}

interface StackSize {
  count: number
  isOpen: boolean
  cardHeight: number
}

export const HEADER_HEIGHT = 40

const CARD_GAP = 8
const PEEK = 9
const SHRINK = 0.06
// More cards than these behind the first one say nothing new.
const CARDS_BEHIND = 2
const TRAIL_LOSS = 0.13
const LEAST_TRAIL = 0.45

export function placeCard({
  index,
  isOpen,
  cardHeight,
}: CardInStack): CardPlace {
  if (isOpen) {
    const top = HEADER_HEIGHT + index * (cardHeight + CARD_GAP)

    return { top, scale: 1, opacity: 1 }
  }

  const depth = Math.min(index, CARDS_BEHIND)
  const scale = 1 - depth * SHRINK
  // A card shrinks around its middle, so its lower edge moves up. This brings
  // the edge back below the card in front.
  const lostBelow = (cardHeight - cardHeight * scale) / 2
  const top = lostBelow + depth * PEEK

  return { top, scale, opacity: Number(index <= CARDS_BEHIND) }
}

export function readStackHeight({
  count,
  isOpen,
  cardHeight,
}: StackSize): number {
  if (count == 0) {
    return 0
  }

  if (isOpen) {
    return HEADER_HEIGHT + count * (cardHeight + CARD_GAP) - CARD_GAP
  }

  return cardHeight + Math.min(count - 1, CARDS_BEHIND) * PEEK
}

// A pile that is pulled away does not move as one plate: every card follows a
// little less than the one in front of it.
export function readTrail(index: number): number {
  return Math.max(LEAST_TRAIL, 1 - index * TRAIL_LOSS)
}
