interface CenterQuestion {
  // The middle of the chip or the tab, from the left end of the whole line.
  center: number
  contentLength: number
  windowLength: number
  // A browser counts from right to left as 0, -1, -2.
  countsBackwards: boolean
}

// How far the line scrolls to show this chip or tab in the middle.
export function readCenteredOffset({
  center,
  contentLength,
  windowLength,
  countsBackwards,
}: CenterQuestion): number {
  const room = Math.max(contentLength - windowLength, 0)
  const offset = Math.min(Math.max(center - windowLength / 2, 0), room)

  if (countsBackwards) {
    return offset - room
  }

  return offset
}
