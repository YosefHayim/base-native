// One shape of a component, on a phone screen that is 390 wide. A frame is only
// an outline with other parts in it.
export interface Part {
  kind: 'block' | 'frame'
  x: number
  y: number
  width: number
  height: number
  corner: number
}

export interface PartsOfComponent {
  height: number
  // Fills the whole screen instead of standing in the middle.
  isScreen: boolean
  parts: readonly Part[]
}

export interface MovingPart {
  from: Part
  to: Part
  // The old component had more parts. This one becomes a part of its neighbor.
  isLeaving: boolean
}

export const SPACE_AROUND = 20

// The parts where they stand on a screen of this height.
export function placeParts(
  { height, isScreen, parts }: PartsOfComponent,
  screenHeight: number,
): Part[] {
  let top = Math.max(SPACE_AROUND, (screenHeight - height) / 2)

  if (isScreen) {
    top = 0
  }

  return parts.map(function placePart(part) {
    return { ...part, y: part.y + top }
  })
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

export function isFrame({ kind }: Part) {
  return kind == 'frame'
}

export function isBlock({ kind }: Part) {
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
