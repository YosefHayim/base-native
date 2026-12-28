interface TrailSizes {
  // From the first page to this one, each with its own arrow and padding.
  crumbWidths: readonly number[]
  roomWidth: number
  foldButtonWidth: number
}

// The trail always stays on one line. Pages fold away from its start, and this
// page is never one of them.
export function countFoldedCrumbs({
  crumbWidths,
  roomWidth,
  foldButtonWidth,
}: TrailSizes): number {
  let wholeWidth = 0

  for (const crumbWidth of crumbWidths) {
    wholeWidth += crumbWidth
  }

  if (wholeWidth <= roomWidth) {
    return 0
  }

  const earlierWidths = crumbWidths.slice(0, -1)
  let foldedCount = earlierWidths.length
  let leftWidth = roomWidth - foldButtonWidth - (crumbWidths.at(-1) ?? 0)

  for (const crumbWidth of earlierWidths.reverse()) {
    leftWidth -= crumbWidth

    if (leftWidth < 0) {
      return foldedCount
    }

    foldedCount -= 1
  }

  return foldedCount
}

const SHOWN_BEFORE_MEASURING = 2

// Enough for most phones, so the first picture seldom has to change.
export function guessFoldedCrumbs(crumbCount: number): number {
  return Math.max(crumbCount - SHOWN_BEFORE_MEASURING, 0)
}
