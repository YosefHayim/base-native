export interface VoiceNoteTrim {
  start: number
  end: number
}

export type HoldOutcome = 'keep' | 'cancel' | 'lock' | 'tooShort'

export interface HoldMove {
  towardCancel: number
  upward: number
}

interface HoldEnd {
  move: HoldMove
  heldMilliseconds: number
}

interface TrimChange {
  trim: VoiceNoteTrim
  seconds: number
}

export const CANCEL_DISTANCE = 96
export const LOCK_DISTANCE = 68
export const SHORTEST_HOLD_MILLISECONDS = 400
export const SHORTEST_TRIM_SECONDS = 1

export function keepBetween(amount: number, least: number, most: number) {
  return Math.min(Math.max(amount, least), most)
}

// Sliding up wins over time: a quick flick up is a wish to lock.
export function readHoldEnd({ move, heldMilliseconds }: HoldEnd): HoldOutcome {
  if (move.towardCancel >= CANCEL_DISTANCE) {
    return 'cancel'
  }

  if (move.upward >= LOCK_DISTANCE) {
    return 'lock'
  }

  if (heldMilliseconds < SHORTEST_HOLD_MILLISECONDS) {
    return 'tooShort'
  }

  return 'keep'
}

export function keepTrimInside({ trim, seconds }: TrimChange): VoiceNoteTrim {
  const shortest = Math.min(SHORTEST_TRIM_SECONDS, seconds)
  const start = keepBetween(trim.start, 0, seconds - shortest)
  const end = keepBetween(trim.end, start + shortest, seconds)

  return { start, end }
}

// A note of any length is drawn with the same number of bars. Each bar shows the
// loudest moment of its share, so a short word is never lost.
export function fitLevels(levels: number[], barCount: number): number[] {
  const bars = []

  for (const barNumber of Array(barCount).keys()) {
    const first = Math.floor((barNumber * levels.length) / barCount)
    const after = Math.ceil(((barNumber + 1) * levels.length) / barCount)
    const share = levels.slice(first, after)
    const loudest = Math.max(0, ...share)

    bars.push(keepBetween(loudest, 0, 1))
  }

  return bars
}

// While recording, the newest sound stands at the end and older sound moves on.
export function readLatestLevels(levels: number[], barCount: number) {
  // Before the wave knows how wide it is, there is no room for a bar.
  if (barCount == 0) {
    return []
  }

  const latest = levels.slice(-barCount)
  const silence = Array<number>(barCount - latest.length).fill(0)

  return [...silence, ...latest]
}

export function formatSeconds(seconds: number) {
  const wholeSeconds = Math.floor(Math.max(seconds, 0))
  const minutes = Math.floor(wholeSeconds / 60)
  const rest = String(wholeSeconds % 60).padStart(2, '0')

  return `${minutes}:${rest}`
}
