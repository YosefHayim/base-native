interface Sweep {
  photoIds: readonly string[]
  // What was chosen before the finger landed.
  chosenBefore: readonly string[]
  fromIndex: number
  toIndex: number
}

// The first photo decides: a sweep that starts on a free photo chooses, one
// that starts on a chosen photo lets go. Sliding back undoes it.
export function sweepPhotos({
  photoIds,
  chosenBefore,
  fromIndex,
  toIndex,
}: Sweep): string[] {
  const firstId = photoIds[fromIndex]

  if (firstId == null) {
    return [...chosenBefore]
  }

  const start = Math.min(fromIndex, toIndex)
  const end = Math.max(fromIndex, toIndex)
  const sweptIds = photoIds.slice(start, end + 1)

  if (chosenBefore.includes(firstId)) {
    return removeIds(chosenBefore, sweptIds)
  }

  return addIds(chosenBefore, sweptIds)
}

// A whole day at once. Only a day that is fully chosen lets go.
export function toggleDay(
  chosenIds: readonly string[],
  dayIds: readonly string[],
): string[] {
  if (isWholeDayChosen(chosenIds, dayIds)) {
    return removeIds(chosenIds, dayIds)
  }

  return addIds(chosenIds, dayIds)
}

export function isWholeDayChosen(
  chosenIds: readonly string[],
  dayIds: readonly string[],
): boolean {
  const chosen = new Set(chosenIds)

  return dayIds.every(function isChosen(id) {
    return chosen.has(id)
  })
}

// Pixels for one step of scrolling while a sweep is near the edge. Closer to
// the edge is faster.
export function pickSweepScroll(fingerY: number, windowHeight: number): number {
  if (fingerY < SCROLL_EDGE) {
    return -readEdgeSpeed(fingerY)
  }

  if (fingerY > windowHeight - SCROLL_EDGE) {
    return readEdgeSpeed(windowHeight - fingerY)
  }

  return 0
}

function readEdgeSpeed(distanceToEdge: number) {
  const depth = Math.min(1 - distanceToEdge / SCROLL_EDGE, 1)

  return Math.ceil(depth * FASTEST_SCROLL)
}

function addIds(chosenIds: readonly string[], newIds: readonly string[]) {
  return [...new Set([...chosenIds, ...newIds])]
}

function removeIds(chosenIds: readonly string[], goneIds: readonly string[]) {
  const gone = new Set(goneIds)

  return chosenIds.filter(function isKept(id) {
    return gone.has(id) == false
  })
}

const SCROLL_EDGE = 56
const FASTEST_SCROLL = 14
