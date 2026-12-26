export interface ReorderListItem {
  id: string
  label: string
  description?: string
  disabled?: boolean
}

export type RowHeights = ReadonlyMap<string, number>

interface RowMove<Item> {
  items: readonly Item[]
  id: string
  toIndex: number
}

interface CarriedRow {
  items: readonly ReorderListItem[]
  id: string
  carriedTop: number
  heights: RowHeights
}

interface CarriedEdges {
  spaceAbove: number
  spaceBelow: number
  movedDown: number
}

interface ShownRow {
  top: number
  height: number
  scrolledBy: number
  windowHeight: number
}

export const ROW_GAP = 8

const SCROLL_EDGE = 56
const FASTEST_SCROLL = 14

// Fixed rows keep their place, so a row can only land where a free row is.
export function listFreeIndexes(items: readonly ReorderListItem[]): number[] {
  const freeIndexes: number[] = []

  for (const [index, item] of items.entries()) {
    if (item.disabled != true) {
      freeIndexes.push(index)
    }
  }

  return freeIndexes
}

export function moveItem<Item extends ReorderListItem>({
  items,
  id,
  toIndex,
}: RowMove<Item>): Item[] {
  const freeItems = items.filter(function isFree(item) {
    return item.disabled != true
  })

  const movedItem = freeItems.find(function isMoved(item) {
    return item.id == id
  })

  if (movedItem == null) {
    return [...items]
  }

  const freeIndexes = listFreeIndexes(items)
  const landingIndex = pickNearest(freeIndexes, toIndex)
  const landingPlace = freeIndexes.indexOf(landingIndex)

  const waitingItems = freeItems.filter(function staysBehind(item) {
    return item.id != id
  })

  waitingItems.splice(landingPlace, 0, movedItem)

  const nextItems: Item[] = []

  for (const item of items) {
    if (item.disabled) {
      nextItems.push(item)
      continue
    }

    const nextFreeItem = waitingItems.shift()

    if (nextFreeItem != null) {
      nextItems.push(nextFreeItem)
    }
  }

  return nextItems
}

export function stepIndex(
  items: readonly ReorderListItem[],
  fromIndex: number,
  direction: 'up' | 'down',
): number {
  const freeIndexes = listFreeIndexes(items)

  if (direction == 'up') {
    const indexesAbove = freeIndexes.filter(function isAbove(index) {
      return index < fromIndex
    })

    return indexesAbove.at(-1) ?? fromIndex
  }

  const nextIndex = freeIndexes.find(function isBelow(index) {
    return index > fromIndex
  })

  return nextIndex ?? fromIndex
}

export function measureTops(
  items: readonly ReorderListItem[],
  heights: RowHeights,
): Map<string, number> {
  const tops = new Map<string, number>()
  let nextTop = 0

  for (const item of items) {
    tops.set(item.id, nextTop)
    nextTop += readHeight(heights, item.id) + ROW_GAP
  }

  return tops
}

export function measureTotalHeight(
  items: readonly ReorderListItem[],
  heights: RowHeights,
): number {
  let totalHeight = 0

  for (const item of items) {
    totalHeight += readHeight(heights, item.id)
  }

  const gapCount = Math.max(items.length - 1, 0)

  return totalHeight + gapCount * ROW_GAP
}

// Each free place is tried, and the one closest to the carried row wins. That
// holds for rows of any height, and the answer never flickers between two.
export function pickLandingIndex({
  items,
  id,
  carriedTop,
  heights,
}: CarriedRow): number {
  let landingIndex = 0
  let smallestDistance = Number.POSITIVE_INFINITY

  for (const freeIndex of listFreeIndexes(items)) {
    const triedItems = moveItem({ items, id, toIndex: freeIndex })
    const triedTop = measureTops(triedItems, heights).get(id) ?? 0
    const distance = Math.abs(triedTop - carriedTop)

    if (distance < smallestDistance) {
      smallestDistance = distance
      landingIndex = freeIndex
    }
  }

  return landingIndex
}

// The nearer to the edge, the faster, and only on the way to that edge.
export function pickScrollStep({
  spaceAbove,
  spaceBelow,
  movedDown,
}: CarriedEdges): number {
  if (movedDown < 0 && spaceAbove < SCROLL_EDGE) {
    return -readScrollSpeed(spaceAbove)
  }

  if (movedDown > 0 && spaceBelow < SCROLL_EDGE) {
    return readScrollSpeed(spaceBelow)
  }

  return 0
}

export function pickScrollToShow({
  top,
  height,
  scrolledBy,
  windowHeight,
}: ShownRow): number {
  if (top < scrolledBy) {
    return top
  }

  const bottom = top + height

  if (bottom > scrolledBy + windowHeight) {
    return bottom - windowHeight
  }

  return scrolledBy
}

export function readHeight(heights: RowHeights, id: string): number {
  return heights.get(id) ?? 0
}

function readScrollSpeed(spaceLeft: number): number {
  const closeness = Math.min((SCROLL_EDGE - spaceLeft) / SCROLL_EDGE, 1)

  return Math.ceil(closeness * FASTEST_SCROLL)
}

function pickNearest(places: readonly number[], wanted: number): number {
  let nearest = wanted
  let smallestDistance = Number.POSITIVE_INFINITY

  for (const place of places) {
    const distance = Math.abs(place - wanted)

    if (distance < smallestDistance) {
      smallestDistance = distance
      nearest = place
    }
  }

  return nearest
}
