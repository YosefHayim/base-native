// A time is counted in minutes since midnight: 14:30 is 870.

import { DIGITS } from '../../words-and-labels/characters'
import { MINUTES_IN_DAY, MINUTES_IN_HOUR } from '../time-units'

export interface TimeLimits {
  minuteStep: number
  earliest: number | null
  latest: number | null
}

export type DayHalf = 'am' | 'pm'

interface TypedTime {
  typedText: string
  hasTwelveHours: boolean
  // The time chosen before, whose half of the day a bare "3" stays in.
  chosenTime: number | null
}

const MINUTES_IN_HALF_DAY = MINUTES_IN_DAY / 2
const FIRST_MORNING_HOUR = 7

// '14:30' becomes 870. Anything that isn't a time of the day becomes null.
export function readClockTime(clockTime: string): number | null {
  const [hourText, minuteText] = clockTime.split(':')
  const hours = readWholeNumber(hourText)
  const minutes = readWholeNumber(minuteText)

  if (hours == null || minutes == null || hours > 23 || minutes > 59) {
    return null
  }

  return hours * MINUTES_IN_HOUR + minutes
}

// 870 becomes '14:30', the same in every country.
export function writeClockTime(time: number): string {
  const hourText = String(readHour(time)).padStart(2, '0')
  const minuteText = String(readMinute(time)).padStart(2, '0')

  return `${hourText}:${minuteText}`
}

export function readHour(time: number): number {
  return Math.floor(time / MINUTES_IN_HOUR)
}

export function readMinute(time: number): number {
  return time % MINUTES_IN_HOUR
}

export function readDayHalf(time: number): DayHalf {
  if (time < MINUTES_IN_HALF_DAY) {
    return 'am'
  }

  return 'pm'
}

// Midnight and noon are both called twelve.
export function readTwelveHour(time: number): number {
  const hourOfHalf = readHour(time) % 12

  if (hourOfHalf == 0) {
    return 12
  }

  return hourOfHalf
}

// A latest time before the earliest one means the night in between: 22 to 6.
export function isTimeAllowed(time: number, limits: TimeLimits): boolean {
  const { earliest, latest } = limits
  const isLateEnough = earliest == null || time >= earliest
  const isEarlyEnough = latest == null || time <= latest

  if (earliest != null && latest != null && latest < earliest) {
    return isLateEnough || isEarlyEnough
  }

  return isLateEnough && isEarlyEnough
}

export function listAllowedTimes(limits: TimeLimits): readonly number[] {
  const wholeStep = Math.max(Math.round(limits.minuteStep), 1)
  const allowedTimes: number[] = []
  let time = 0

  while (time < MINUTES_IN_DAY) {
    if (isTimeAllowed(time, limits)) {
      allowedTimes.push(time)
    }

    time += wholeStep
  }

  return allowedTimes
}

export function findClosestTime(
  time: number,
  allowedTimes: readonly number[],
): number | null {
  let closestTime: number | null = null
  let smallestDistance = MINUTES_IN_DAY

  for (const allowedTime of allowedTimes) {
    const distance = Math.abs(allowedTime - time)

    if (distance < smallestDistance) {
      closestTime = allowedTime
      smallestDistance = distance
    }
  }

  return closestTime
}

// The next allowed time after this one, or the one before it.
export function stepTime(
  time: number,
  direction: 'later' | 'earlier',
  allowedTimes: readonly number[],
): number {
  if (direction == 'later') {
    const laterTime = allowedTimes.find(function isLater(allowedTime) {
      return allowedTime > time
    })

    return laterTime ?? time
  }

  const earlierTime = allowedTimes.findLast(function isEarlier(allowedTime) {
    return allowedTime < time
  })

  return earlierTime ?? time
}

export function joinTime(
  shownHour: number,
  minute: number,
  dayHalf: DayHalf | null,
): number {
  if (dayHalf == null) {
    return shownHour * MINUTES_IN_HOUR + minute
  }

  const timeInHalf = (shownHour % 12) * MINUTES_IN_HOUR + minute

  if (dayHalf == 'pm') {
    return timeInHalf + MINUTES_IN_HALF_DAY
  }

  return timeInHalf
}

// Understands what people really type: 9, 930, 9:30, 9.30pm, 21h15, 2 p.m.
export function readTypedTime({
  typedText,
  hasTwelveHours,
  chosenTime,
}: TypedTime): number | null {
  const numbers = listNumbers(typedText)
  const [firstNumber, secondNumber] = numbers

  if (firstNumber == null || numbers.length > 2) {
    return null
  }

  let hourText = firstNumber
  let minuteText = secondNumber ?? '0'

  if (secondNumber == null && firstNumber.length > 2) {
    hourText = firstNumber.slice(0, -2)
    minuteText = firstNumber.slice(-2)
  }

  const hour = Number(hourText)
  const minute = Number(minuteText)
  const typedHalf = readTypedHalf(typedText)

  if (hour > 23 || minute > 59 || hourText.length > 2) {
    return null
  }

  if (typedHalf != null) {
    if (hour == 0 || hour > 12) {
      return null
    }

    return joinTime(hour, minute, typedHalf)
  }

  // Nobody writes 0:15 or 14:00 on a clock that ends at twelve.
  const isWrittenInFull = hour == 0 || hour > 12 || hourText.startsWith('0')

  if (hasTwelveHours == false || isWrittenInFull) {
    return hour * MINUTES_IN_HOUR + minute
  }

  return joinTime(hour, minute, guessDayHalf(hour, chosenTime))
}

function guessDayHalf(hour: number, chosenTime: number | null): DayHalf {
  if (chosenTime != null) {
    return readDayHalf(chosenTime)
  }

  if (hour >= FIRST_MORNING_HOUR && hour < 12) {
    return 'am'
  }

  return 'pm'
}

function readTypedHalf(typedText: string): DayHalf | null {
  const lowerText = typedText.toLowerCase()

  if (lowerText.includes('p')) {
    return 'pm'
  }

  if (lowerText.includes('a')) {
    return 'am'
  }

  return null
}

function listNumbers(typedText: string): readonly string[] {
  const numbers: string[] = []
  let currentNumber = ''

  for (const letter of typedText) {
    if (DIGITS.includes(letter)) {
      currentNumber += letter
      continue
    }

    if (currentNumber != '') {
      numbers.push(currentNumber)
      currentNumber = ''
    }
  }

  if (currentNumber != '') {
    numbers.push(currentNumber)
  }

  return numbers
}

function readWholeNumber(digits: string | undefined): number | null {
  if (digits == null || digits == '') {
    return null
  }

  const wholeNumber = Number(digits)

  if (Number.isInteger(wholeNumber) == false || wholeNumber < 0) {
    return null
  }

  return wholeNumber
}
