// Where a part is at a moment of its story, in seconds. All distances are in
// the units of the drawing, all turns in degrees.
export type Motion = (seconds: number) => number

export interface Moves {
  moveX?: Motion
  moveY?: Motion
  turn?: Motion
  stretch?: Motion
  fade?: Motion
}

export interface Span {
  start: number
  end: number
}

interface Visit {
  leaves: Span
  returns: Span
}

interface Swing extends Span {
  size: number
  swings: number
}

interface Jump extends Span {
  height: number
}

const SAMPLES_PER_SECOND = 30

// How much of the span has passed: 0 before it, 1 after it.
export function readShare(seconds: number, { start, end }: Span): number {
  const share = (seconds - start) / (end - start)

  return Math.min(Math.max(share, 0), 1)
}

// The same share, but it starts and stops softly.
export function readSoftShare(seconds: number, span: Span): number {
  const share = readShare(seconds, span)

  return share * share * (3 - 2 * share)
}

// 0 at home, 1 while away.
export function readVisit(seconds: number, { leaves, returns }: Visit): number {
  return readSoftShare(seconds, leaves) - readSoftShare(seconds, returns)
}

// A push that dies out: it begins and ends at rest.
export function readSwing(seconds: number, swing: Swing): number {
  const share = readShare(seconds, swing)
  const calm = (1 - share) * (1 - share)

  return swing.size * Math.sin(share * swing.swings * 2 * Math.PI) * calm
}

// Something held to one side and let go: it begins at its full size.
export function readRelease(seconds: number, release: Swing): number {
  const share = readShare(seconds, release)
  const calm = (1 - share) * (1 - share)

  return release.size * Math.cos(share * release.swings * 2 * Math.PI) * calm
}

// A throw, straight up and down again. Up is negative on a screen.
export function readJump(seconds: number, jump: Jump): number {
  const share = readShare(seconds, jump)

  return -4 * jump.height * share * (1 - share)
}

export interface MotionSamples {
  shares: number[]
  amounts: number[]
}

// A phone moves things outside JavaScript, so it needs the whole movement as
// numbers before it starts.
export function sampleMotion(
  motion: Motion,
  roundSeconds: number,
): MotionSamples {
  const lastSample = Math.round(roundSeconds * SAMPLES_PER_SECOND)

  const shares = Array.from(
    { length: lastSample + 1 },
    function readPlace(_unused, sample) {
      return sample / lastSample
    },
  )

  const amounts = shares.map(function readAmount(share) {
    return motion(share * roundSeconds)
  })

  return { shares, amounts }
}
