export type SortDeckSide = 'left' | 'up' | 'right'

export interface SortDeckSides {
  left: string
  right: string
  up?: string
}

export interface SortDeckDecision {
  id: string
  side: SortDeckSide
}

interface Release {
  movedRight: number
  movedDown: number
  speedRight: number
  speedDown: number
  width: number
  height: number
  hasUp: boolean
}

const FAR_SHARE = 0.35
const FAST_SPEED = 0.5
const SHORTEST_FLICK = 24

export function readThrownSide(release: Release): SortDeckSide | undefined {
  const movedSideways = Math.abs(release.movedRight)

  if (release.hasUp && -release.movedDown > movedSideways) {
    const isThrownUp = isThrown({
      moved: -release.movedDown,
      speed: -release.speedDown,
      length: release.height,
    })

    if (isThrownUp) {
      return 'up'
    }

    return undefined
  }

  const direction = Math.sign(release.movedRight)
  const isThrownSideways = isThrown({
    moved: movedSideways,
    speed: release.speedRight * direction,
    length: release.width,
  })

  if (isThrownSideways == false) {
    return undefined
  }

  if (direction > 0) {
    return 'right'
  }

  return 'left'
}

interface Travel {
  moved: number
  speed: number
  length: number
}

// A flick back toward the middle is a change of mind, however far the card is.
function isThrown({ moved, speed, length }: Travel) {
  if (speed < -FAST_SPEED) {
    return false
  }

  if (moved > length * FAR_SHARE) {
    return true
  }

  return speed > FAST_SPEED && moved > SHORTEST_FLICK
}

export function listWaitingItems<Card extends { id: string }>(
  items: Card[],
  decisions: SortDeckDecision[],
) {
  const decidedIds = new Set(
    decisions.map(function readId(decision) {
      return decision.id
    }),
  )

  return items.filter(function isWaiting(card) {
    return decidedIds.has(card.id) == false
  })
}

// A card the app has taken away can't come back, so Undo skips it.
export function findLastUndoable(
  items: { id: string }[],
  decisions: SortDeckDecision[],
) {
  return decisions.findLast(function isStillInDeck(decision) {
    return items.some(function hasSameId(card) {
      return card.id == decision.id
    })
  })
}
