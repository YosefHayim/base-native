interface RowPlace {
  offset: number
  rowWidth: number
  contentWidth: number
}

// Half a pixel can be left at the very end of a row.
const SMALLEST_REST = 2

// Part of what was seen stays, so nobody loses their place.
const STEP_SHARE = 0.75

export function hasMoreToShow({ offset, rowWidth, contentWidth }: RowPlace) {
  return contentWidth - rowWidth - offset > SMALLEST_REST
}

export function pickNextOffset({
  offset,
  rowWidth,
  contentWidth,
}: RowPlace): number {
  const lastOffset = Math.max(contentWidth - rowWidth, 0)

  return Math.min(offset + rowWidth * STEP_SHARE, lastOffset)
}
