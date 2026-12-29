import type { Spring } from '../motion/moving-marker-shape'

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

// A record is never cut off. Longer ones are engraved smaller.
export function pickEngravedSize({
  text,
  roomWidth,
  largestSize,
}: EngravedLine): number {
  const fittingSize = roomWidth / (Math.max(text.length, 1) * LETTER_WIDTH)

  return Math.min(fittingSize, largestSize)
}
