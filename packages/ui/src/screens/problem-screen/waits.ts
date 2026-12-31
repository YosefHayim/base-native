import { MILLISECONDS_IN_MINUTE } from '../../dates-and-times/time-units'

const FIRST_WAIT_SECONDS = 5
const LONGEST_WAIT_SECONDS = 60

// Every try that fails doubles the wait, so a phone without a network stays calm.
export function pickSecondsUntilNextTry(failedTries: number): number {
  const seconds = FIRST_WAIT_SECONDS * 2 ** failedTries

  return Math.min(seconds, LONGEST_WAIT_SECONDS)
}

// Rounded up: half a minute left is still a minute of waiting.
export function countMinutesLeft(backAt: Date, now: Date): number {
  const millisecondsLeft = backAt.getTime() - now.getTime()
  const minutesLeft = Math.ceil(millisecondsLeft / MILLISECONDS_IN_MINUTE)

  return Math.max(0, minutesLeft)
}

export function isSameDay(one: Date, other: Date): boolean {
  return one.toDateString() == other.toDateString()
}
