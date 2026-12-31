// Where the moon stands between the earth and the sun, after "Astronomical
// Algorithms" by Jean Meeus, chapters 25 and 47, with the terms that move the
// moon by more than a hundredth of a degree. Tested against the tables of NASA.

import { FULL_TURN_DEGREES } from '../../motion/angles'
import { MILLISECONDS_IN_DAY } from '../time-units'

export type MoonPhase =
  | 'newMoon'
  | 'waxingCrescent'
  | 'firstQuarter'
  | 'waxingGibbous'
  | 'fullMoon'
  | 'waningGibbous'
  | 'lastQuarter'
  | 'waningCrescent'

export type SearchDirection = 'forward' | 'backward'

interface PhaseSearch {
  from: Date
  direction: SearchDirection
  phases: readonly MoonPhase[]
  isInBuiltPage?: boolean
}

interface MoonKey {
  key: string
  date: Date
}

// From one new moon to the next, on average.
export const DAYS_IN_MOON_MONTH = 29.530588

// Every phase comes back within so many days.
const LONGEST_MOON_MONTH = 31

const DAYS_IN_CENTURY = 36_525
// Noon on the first of January 2000, where the formulas count from.
const START_OF_COUNT = Date.UTC(2000, 0, 1, 12)

// These four last one moment only. The four between them last about a week.
const SHORT_PHASES = [
  { phase: 'newMoon', angle: 0 },
  { phase: 'firstQuarter', angle: 90 },
  { phase: 'fullMoon', angle: 180 },
  { phase: 'lastQuarter', angle: 270 },
] as const

const MOMENTS = ['newMoon', 'firstQuarter', 'fullMoon', 'lastQuarter'] as const

// The angle from the sun to the moon as seen from the earth: 0 is new moon, 90
// first quarter, 180 full moon and 270 last quarter.
export function readMoonAngle(milliseconds: number): number {
  const days = (milliseconds - START_OF_COUNT) / MILLISECONDS_IN_DAY
  const centuries = days / DAYS_IN_CENTURY
  const angle = findMoonPlace(centuries) - findSunPlace(centuries)

  return keepInCircle(angle)
}

function findSunPlace(centuries: number): number {
  const steadyPlace = 280.46646 + 36_000.76983 * centuries
  const sunAnomaly = 357.52911 + 35_999.05029 * centuries

  return (
    steadyPlace +
    1.914602 * sinus(sunAnomaly) +
    0.019993 * sinus(2 * sunAnomaly) -
    // The light of the sun is eight minutes old.
    0.00569
  )
}

function findMoonPlace(centuries: number): number {
  const steadyPlace = 218.3164477 + 481_267.88123 * centuries
  // How far the moon has run ahead of the sun, on average.
  const lead = 297.8501921 + 445_267.1114 * centuries
  const sunAnomaly = 357.5291092 + 35_999.05029 * centuries
  const moonAnomaly = 134.9633964 + 477_198.8675 * centuries
  const fromNode = 93.272095 + 483_202.01752 * centuries

  return (
    steadyPlace +
    6.288774 * sinus(moonAnomaly) +
    1.274027 * sinus(2 * lead - moonAnomaly) +
    0.658314 * sinus(2 * lead) +
    0.213618 * sinus(2 * moonAnomaly) -
    0.185116 * sinus(sunAnomaly) -
    0.114332 * sinus(2 * fromNode) +
    0.058793 * sinus(2 * lead - 2 * moonAnomaly) +
    0.057066 * sinus(2 * lead - sunAnomaly - moonAnomaly) +
    0.053322 * sinus(2 * lead + moonAnomaly) +
    0.045758 * sinus(2 * lead - sunAnomaly) -
    0.040923 * sinus(sunAnomaly - moonAnomaly) -
    0.03472 * sinus(lead) -
    0.030383 * sinus(sunAnomaly + moonAnomaly) +
    0.015327 * sinus(2 * lead - 2 * fromNode) -
    0.012528 * sinus(moonAnomaly + 2 * fromNode) +
    0.01098 * sinus(moonAnomaly - 2 * fromNode) +
    0.010675 * sinus(4 * lead - moonAnomaly) +
    0.010034 * sinus(3 * moonAnomaly)
  )
}

// From 0 at new moon to 1 at full moon.
export function readLitShare(moonAngle: number): number {
  return (1 - cosinus(moonAngle)) / 2
}

// The page is built in another time zone than the one it is read in. Both then
// draw the moon of the same hour in UTC, and the true one follows at once.
export function readMoment(date: Date, isInBuiltPage: boolean): number {
  if (isInBuiltPage == false) {
    return date.getTime()
  }

  return Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    date.getHours(),
    date.getMinutes(),
  )
}

// A day is called full moon when the moon gets full on it, at any hour. A moon
// of 99 percent the day before is not full yet.
export function readPhaseOfDay(date: Date, isInBuiltPage = false): MoonPhase {
  const midnight = new Date(date)

  midnight.setHours(0, 0, 0, 0)

  const nextMidnight = addDays(midnight, 1)
  const angleAtStart = readMoonAngle(readMoment(midnight, isInBuiltPage))
  const angleAtEnd = readMoonAngle(readMoment(nextMidnight, isInBuiltPage))
  const movedInDay = keepInCircle(angleAtEnd - angleAtStart)

  for (const { phase, angle } of SHORT_PHASES) {
    const angleLeft = keepInCircle(angle - angleAtStart)

    if (angleLeft < movedInDay) {
      return phase
    }
  }

  return namePhaseBetween(angleAtStart)
}

// The moon is full, new or half for one moment only, and that moment names its
// whole day. The share is then the one of that moment, or a full moon would be
// 99 percent lit for readers whose clock is far from it.
export function readLitShareOfDay(date: Date, isInBuiltPage = false): number {
  const phaseOfDay = readPhaseOfDay(date, isInBuiltPage)
  const shortPhase = SHORT_PHASES.find(function namesTheDay({ phase }) {
    return phase == phaseOfDay
  })

  if (shortPhase != null) {
    return readLitShare(shortPhase.angle)
  }

  const momentOfDate = readMoment(date, isInBuiltPage)

  return readLitShare(readMoonAngle(momentOfDate))
}

function namePhaseBetween(moonAngle: number): MoonPhase {
  if (moonAngle < 90) {
    return 'waxingCrescent'
  }

  if (moonAngle < 180) {
    return 'waxingGibbous'
  }

  if (moonAngle < 270) {
    return 'waningGibbous'
  }

  return 'waningCrescent'
}

// The calendar counts the days, so the hour stays when the clocks change.
export function addDays(date: Date, days: number): Date {
  const movedDate = new Date(date)

  movedDate.setDate(movedDate.getDate() + days)

  return movedDate
}

export function findPhaseDay({
  from,
  direction,
  phases,
  isInBuiltPage = false,
}: PhaseSearch): Date {
  let step = 1

  if (direction == 'backward') {
    step = -1
  }

  const nearDays = Array.from(
    { length: LONGEST_MOON_MONTH },
    function openNearDay(_, position) {
      return addDays(from, step * (position + 1))
    },
  )

  const phaseDay = nearDays.find(function hasPhase(day) {
    return phases.includes(readPhaseOfDay(day, isInBuiltPage))
  })

  return phaseDay ?? from
}

// An arrow is one day. A page goes to the next new, half or full moon.
export function readDateAfterKey({ key, date }: MoonKey): Date | null {
  switch (key) {
    case 'ArrowRight':
    case 'ArrowUp':
      return addDays(date, 1)

    case 'ArrowLeft':
    case 'ArrowDown':
      return addDays(date, -1)

    case 'PageUp':
      return findPhaseDay({ from: date, direction: 'forward', phases: MOMENTS })

    case 'PageDown':
      return findPhaseDay({
        from: date,
        direction: 'backward',
        phases: MOMENTS,
      })

    default:
      return null
  }
}

export function keepInCircle(angle: number): number {
  return ((angle % FULL_TURN_DEGREES) + FULL_TURN_DEGREES) % FULL_TURN_DEGREES
}

function sinus(degrees: number): number {
  return Math.sin((degrees * Math.PI) / 180)
}

function cosinus(degrees: number): number {
  return Math.cos((degrees * Math.PI) / 180)
}
