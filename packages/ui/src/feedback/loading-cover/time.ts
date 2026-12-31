interface CoverTime {
  busy: boolean
  visible: boolean
  delay: number
  // How long the cover has been there. 0 while it isn't.
  visibleMilliseconds: number
}

interface CoverStep {
  visible: boolean
  afterMilliseconds: number
}

// Once it is there it stays this long, because a cover that comes and goes in
// a blink looks like a mistake.
export const SHORTEST_VISIBLE_MILLISECONDS = 500

// What happens next, or null when everything stays as it is.
export function planCoverStep({
  busy,
  visible,
  delay,
  visibleMilliseconds,
}: CoverTime): CoverStep | null {
  if (busy == visible) {
    return null
  }

  if (busy) {
    return { visible: true, afterMilliseconds: delay }
  }

  const missingTime = SHORTEST_VISIBLE_MILLISECONDS - visibleMilliseconds

  return { visible: false, afterMilliseconds: Math.max(missingTime, 0) }
}
