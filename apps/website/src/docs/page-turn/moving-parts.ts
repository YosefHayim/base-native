// One shape of a page, where it stands in the window. A frame is only an
// outline with other parts in it.
export interface Part {
  kind: 'block' | 'frame'
  x: number
  y: number
  width: number
  height: number
  corner: number
}

export interface MovingPart {
  from: Part
  to: Part
  // The old component had more parts. This one becomes a part of its neighbor.
  isLeaving: boolean
}

// A card becomes a card, and what is on it becomes what is on the next one.
export function matchParts(
  oldParts: readonly Part[],
  newParts: readonly Part[],
): MovingPart[] {
  const movingFrames = matchNeighbors(
    oldParts.filter(isFrame),
    newParts.filter(isFrame),
  )
  const movingBlocks = matchNeighbors(
    oldParts.filter(isBlock),
    newParts.filter(isBlock),
  )

  return [...movingFrames, ...movingBlocks]
}

// While a page is on its way, every part waits where it was.
export function standStill(parts: readonly Part[]): MovingPart[] {
  return parts.map(function waitInPlace(part) {
    return { from: part, to: part, isLeaving: false }
  })
}

// Every new screen is built from the parts of one old screen. Two phones after
// a tablet both come from the tablet.
export function pickOldScreen(
  oldScreens: readonly Part[][],
  newScreen: number,
): Part[] {
  const oldScreen = oldScreens[newScreen] ?? oldScreens.at(-1)

  return oldScreen ?? []
}

// Too many parts look like dust, so only the largest move.
export function keepLargestParts(parts: readonly Part[], count: number) {
  const largestParts = [...parts]
    .sort(function compareSize(first, second) {
      return second.width * second.height - first.width * first.height
    })
    .slice(0, count)

  return parts.filter(function isLarge(part) {
    return largestParts.includes(part)
  })
}

function isFrame({ kind }: Part) {
  return kind == 'frame'
}

function isBlock({ kind }: Part) {
  return kind == 'block'
}

// Both lists go from top to bottom, so a part goes to one near it. With more
// new parts than old ones, an old part becomes several.
function matchNeighbors(
  oldParts: readonly Part[],
  newParts: readonly Part[],
): MovingPart[] {
  if (oldParts.length == 0) {
    return newParts.map(function appearInPlace(part) {
      return { from: part, to: part, isLeaving: false }
    })
  }

  if (newParts.length == 0) {
    return oldParts.map(function leaveInPlace(part) {
      return { from: part, to: part, isLeaving: true }
    })
  }

  const count = Math.max(oldParts.length, newParts.length)
  const movingParts: MovingPart[] = []

  for (const place of Array.from({ length: count }).keys()) {
    const from = pickAt(oldParts, place, count)
    const to = pickAt(newParts, place, count)

    if (from != null && to != null) {
      const isLeaving = movingParts.some(function goesThere(movingPart) {
        return movingPart.to == to
      })

      movingParts.push({ from, to, isLeaving })
    }
  }

  return movingParts
}

function pickAt(parts: readonly Part[], place: number, count: number) {
  const ownPlace = Math.floor((place * parts.length) / count)

  return parts[ownPlace]
}
