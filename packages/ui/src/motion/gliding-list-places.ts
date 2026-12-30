// Where a row stands inside its list, without any movement on it.
export interface RowPlace {
  left: number
  top: number
  width: number
  height: number
  // Counted from the side the words start on, which a row that leaves needs.
  start: number
}

export interface KeptRow<Content> {
  key: string
  content: Content
  isLeaving: boolean
}

interface NewRow<Content> {
  key: string
  content: Content
}

export interface Glide {
  fromAcross: number
  fromDown: number
  startedAt: number
  duration: number
}

// A row that is gone stays where it was in the order, marked as leaving.
export function keepLeavingRows<Content>(
  keptRows: readonly KeptRow<Content>[],
  newRows: readonly NewRow<Content>[],
): KeptRow<Content>[] {
  const newKeys = new Set(
    newRows.map(function readKey(row) {
      return row.key
    }),
  )
  const mergedRows = newRows.map(function toStayingRow(row) {
    return { key: row.key, content: row.content, isLeaving: false }
  })

  for (const [position, keptRow] of keptRows.entries()) {
    if (newKeys.has(keptRow.key)) {
      continue
    }

    mergedRows.splice(position, 0, {
      key: keptRow.key,
      content: keptRow.content,
      isLeaving: true,
    })
  }

  return mergedRows
}

export function isSamePlace(first: RowPlace, second: RowPlace) {
  return (
    first.left == second.left &&
    first.top == second.top &&
    first.width == second.width &&
    first.height == second.height &&
    first.start == second.start
  )
}

// The share of the way that is still ahead. It matches Easing.out(Easing.cubic).
export function readRemainingShare(glide: Glide, now: number) {
  if (glide.duration <= 0) {
    return 0
  }

  const passedShare = Math.min(1, (now - glide.startedAt) / glide.duration)

  return (1 - passedShare) ** 3
}

// How far from its new place a row is drawn, so that it starts exactly where
// it was seen last, also in the middle of an earlier movement.
export function readStartingShift(options: {
  oldPlace: RowPlace
  newPlace: RowPlace
  runningGlide: Glide | null
  now: number
}) {
  const { oldPlace, newPlace, runningGlide, now } = options
  let across = oldPlace.left - newPlace.left
  let down = oldPlace.top - newPlace.top

  if (runningGlide != null) {
    const remainingShare = readRemainingShare(runningGlide, now)

    across += runningGlide.fromAcross * remainingShare
    down += runningGlide.fromDown * remainingShare
  }

  return { across, down }
}
