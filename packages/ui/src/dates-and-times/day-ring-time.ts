import { FULL_TURN_DEGREES } from '../motion/angles'
import type { DayRingWords } from './day-ring-words'
import { MINUTES_IN_DAY } from './time-units'

// A time is minutes after midnight. An angle is degrees clockwise from the top
// of the ring, where midnight is.
export interface DayRange {
  start: number
  end: number
}

export interface DayRingLimits {
  step: number
  shortest: number
  longest: number
}

export type DayRingGrip = 'start' | 'end' | 'both'

interface RangeMove {
  grip: DayRingGrip
  minutes: number
  limits: DayRingLimits
}

export function wrapTime(minute: number): number {
  const remainder = minute % MINUTES_IN_DAY

  return (remainder + MINUTES_IN_DAY) % MINUTES_IN_DAY
}

export function readLength(range: DayRange): number {
  return wrapTime(range.end - range.start)
}

function keepLength(length: number, limits: DayRingLimits): number {
  // Two ends on one time would read as no time at all.
  const longest = Math.min(limits.longest, MINUTES_IN_DAY - 1)
  const notTooShort = Math.max(length, limits.shortest, 1)

  return Math.min(notTooShort, longest)
}

function snapToStep(minute: number, step: number): number {
  return Math.round(minute / step) * step
}

export function fitRange(range: DayRange, limits: DayRingLimits): DayRange {
  const start = wrapTime(range.start)
  const length = keepLength(readLength(range), limits)
  const end = wrapTime(start + length)

  return { start, end }
}

// The minutes are counted from where the drag began and may pass a whole day,
// so an end that is pushed past a limit stays there instead of jumping round.
export function moveRange(range: DayRange, move: RangeMove): DayRange {
  const { grip, minutes, limits } = move
  const length = readLength(range)

  if (minutes == 0) {
    return range
  }

  if (grip == 'start') {
    const reached = snapToStep(range.start + minutes, limits.step)
    const nextLength = keepLength(length - (reached - range.start), limits)

    return { start: wrapTime(range.end - nextLength), end: range.end }
  }

  if (grip == 'end') {
    const reached = snapToStep(range.start + length + minutes, limits.step)
    const nextLength = keepLength(reached - range.start, limits)

    return { start: range.start, end: wrapTime(range.start + nextLength) }
  }

  const reached = snapToStep(range.start + minutes, limits.step)
  const start = wrapTime(reached)

  return { start, end: wrapTime(start + length) }
}

// Where the two ends are drawn: on their times, or side by side around them
// when the times are too close for both signs to be seen.
export function spreadEnds(range: DayRange, apart: number): DayRange {
  const length = readLength(range)
  const gap = Math.min(length, MINUTES_IN_DAY - length)

  if (gap >= apart) {
    return range
  }

  let push = (apart - gap) / 2

  // Almost a whole day: the end comes round to the start from behind.
  if (length > MINUTES_IN_DAY / 2) {
    push = -push
  }

  const start = wrapTime(range.start - push)
  const end = wrapTime(range.end + push)

  return { start, end }
}

export function readAngleOfTime(minute: number): number {
  return (minute / MINUTES_IN_DAY) * FULL_TURN_DEGREES
}

export function readTimeAtPoint(across: number, down: number): number {
  const radians = Math.atan2(across, -down)
  const minute = (radians / (Math.PI * 2)) * MINUTES_IN_DAY

  return wrapTime(minute)
}

// The short way round, so passing midnight is a small step.
export function readTimeChange(from: number, to: number): number {
  const change = wrapTime(to - from)

  if (change > MINUTES_IN_DAY / 2) {
    return change - MINUTES_IN_DAY
  }

  return change
}

export function writeTime(minute: number): string {
  const wrapped = wrapTime(minute)
  const hours = String(Math.floor(wrapped / 60)).padStart(2, '0')
  const minutes = String(wrapped % 60).padStart(2, '0')

  return `${hours}:${minutes}`
}

export function writeLength(length: number, words: DayRingWords): string {
  const hours = Math.floor(length / 60)
  const minutes = length % 60

  if (hours == 0) {
    return words.lengthMinutes(minutes)
  }

  if (minutes == 0) {
    return words.lengthHours(hours)
  }

  const twoDigitMinutes = String(minutes).padStart(2, '0')

  return words.lengthHoursAndMinutes(hours, twoDigitMinutes)
}
