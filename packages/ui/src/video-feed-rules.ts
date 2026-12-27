interface Scrub {
  startShare: number
  movedAcross: number
  width: number
  isRightToLeft: boolean
}

// A clip takes over once more than half of it is in sight.
export function pickClipIndex(
  scrolledBy: number,
  clipHeight: number,
  clipCount: number,
): number {
  if (clipHeight <= 0) {
    return 0
  }

  const nearestIndex = Math.round(scrolledBy / clipHeight)

  return Math.max(Math.min(nearestIndex, clipCount - 1), 0)
}

// Only the clip in sight and its neighbours are drawn.
export function isNearClip(clipIndex: number, shownIndex: number): boolean {
  return Math.abs(clipIndex - shownIndex) <= 1
}

// The finger moves the line by as much as it moves itself, so a touch that
// lands on the line never makes the film jump.
export function readScrubShare({
  startShare,
  movedAcross,
  width,
  isRightToLeft,
}: Scrub): number {
  if (width <= 0) {
    return startShare
  }

  let movedShare = movedAcross / width

  if (isRightToLeft) {
    movedShare = -movedShare
  }

  return keepShare(startShare + movedShare)
}

export function keepShare(share: number): number {
  return Math.min(Math.max(share, 0), 1)
}

export function writeClock(seconds: number): string {
  const wholeSeconds = Math.max(Math.floor(seconds), 0)
  const minutes = Math.floor(wholeSeconds / 60)
  const restSeconds = String(wholeSeconds % 60).padStart(2, '0')

  return `${minutes}:${restSeconds}`
}

// 1,284 has room below an action, 12,400 is written as 12.4K.
export function writeShortCount(count: number, locale?: string): string {
  if (count < FIRST_SHORT_COUNT) {
    return count.toLocaleString(locale)
  }

  return count.toLocaleString(locale, {
    notation: 'compact',
    maximumFractionDigits: 1,
  })
}

const FIRST_SHORT_COUNT = 10_000
