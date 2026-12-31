import type { Spring } from '../../motion/moving-marker-shape'

export type MedalSide = 'front' | 'back'

interface EngravedLine {
  text: string
  roomWidth: number
  largestSize: number
}

// How long a push still carries the medal, in seconds.
const CARRIES_ON = 0.5
// Figures and capitals are about this wide, against the size of the letters.
const LETTER_WIDTH = 0.6

export function readSide(halfTurns: number): MedalSide {
  if (halfTurns % 2 == 0) {
    return 'front'
  }

  return 'back'
}

// A medal never comes to rest on its edge. The harder the push, the more often
// it goes around first.
export function pickLandingHalfTurns(turn: Spring): number {
  const landing = turn.at + turn.speed * CARRIES_ON

  return Math.round(landing / 180)
}

// The shown side is the one that looks at the reader, not the last one it lay on.
export function readVisibleSide(degrees: number): MedalSide {
  const halfTurns = Math.round(degrees / 180)

  return readSide(halfTurns)
}

interface SpinFrame {
  // Degrees, and degrees per second.
  turn: Spring
  seconds: number
}

interface SpinStop {
  degrees: number
  side: MedalSide
}

// A round in twelve seconds.
const SPIN_SPEED = 30
// How fast a push or a burst dies down to that speed.
const SLOWS_DOWN = 1.6
// The extra speed that adds about half a turn before it has died down again.
export const SPIN_BURST = 180 * SLOWS_DOWN
const FASTEST_SPEED = 1440
// After a hidden tab the next picture comes late. It must not jump.
const LONGEST_FRAME = 1 / 20

// A medal that keeps turning: whatever the speed is now, it eases to its own.
export function moveSpin({ turn, seconds }: SpinFrame): Spring {
  const frame = Math.min(seconds, LONGEST_FRAME)
  const pace = Math.max(-FASTEST_SPEED, Math.min(turn.speed, FASTEST_SPEED))
  const easedShare = 1 - Math.exp(-SLOWS_DOWN * frame)
  const speed = pace + (SPIN_SPEED - pace) * easedShare

  return { at: turn.at + speed * frame, speed }
}

// The next place ahead where the asked side looks at the reader.
export function pickStopHalfTurns({ degrees, side }: SpinStop): number {
  const nextHalfTurns = Math.ceil(degrees / 180)

  if (readSide(Math.abs(nextHalfTurns)) == side) {
    return nextHalfTurns
  }

  return nextHalfTurns + 1
}

// Where the band of light stands on the face, from -1 on one rim to 1 on the
// other. It crosses once in every half turn, while the face looks at the reader.
export function readGlintPlace(degrees: number): number {
  const fromFacing = degrees - Math.round(degrees / 180) * 180

  return fromFacing / GLINT_REACH
}

const GLINT_REACH = 40

// A record is never cut off. Longer ones are engraved smaller.
export function pickEngravedSize({
  text,
  roomWidth,
  largestSize,
}: EngravedLine): number {
  const fittingSize = roomWidth / (Math.max(text.length, 1) * LETTER_WIDTH)

  return Math.min(fittingSize, largestSize)
}
