import type { Direction } from '../../design/direction'
import { MINUTES_IN_DAY } from '../time-units'

const USUAL_WORK_START = 9 * 60
const USUAL_WORK_END = 18 * 60
const PULL_PAST_THE_END = 0.25
const THROW_MILLISECONDS = 140

export type HourCycle = 'h23' | 'h12'

export interface TimeZoneCity {
  name: string
  offset: number
  workStart?: number
  workEnd?: number
}

interface CityMoment {
  city: TimeZoneCity
  homeCity: TimeZoneCity
  value: number
}

export interface SharedHours {
  start: number
  end: number
}

interface TimeWords {
  hourCycle: HourCycle
  morningLabel: string
  afternoonLabel: string
}

interface RibbonMove {
  startMinutes: number
  movedX: number
  dayWidth: number
  direction: Direction
}

interface RibbonKey {
  key: string
  value: number
  step: number
  direction: Direction
}

export function readWorkingHours({ workStart, workEnd }: TimeZoneCity) {
  return {
    start: workStart ?? USUAL_WORK_START,
    end: workEnd ?? USUAL_WORK_END,
  }
}

// The value counts from midnight in the first city, so another city can already
// be in the next day (1) or still in the day before (-1).
export function readCityMoment({ city, homeCity, value }: CityMoment) {
  const minutes = value + city.offset - homeCity.offset
  const dayShift = Math.floor(minutes / MINUTES_IN_DAY)

  return { dayShift, minutes: minutes - dayShift * MINUTES_IN_DAY }
}

export function isCityAtWork(moment: CityMoment): boolean {
  const { minutes } = readCityMoment(moment)
  const { start, end } = readWorkingHours(moment.city)

  if (start > end) {
    return minutes >= start || minutes < end
  }

  return minutes >= start && minutes < end
}

// Whether everybody is at work can only change when a workday starts or ends.
export function listSharedHours(
  cities: readonly TimeZoneCity[],
): SharedHours[] {
  const [homeCity] = cities

  if (homeCity == null) {
    return []
  }

  const changes = [0, MINUTES_IN_DAY]

  for (const city of cities) {
    const { start, end } = readWorkingHours(city)
    const aheadOfHome = city.offset - homeCity.offset

    changes.push(keepInDay(start - aheadOfHome), keepInDay(end - aheadOfHome))
  }

  changes.sort(function byTime(earlier, later) {
    return earlier - later
  })

  const sharedHours: SharedHours[] = []

  for (const [place, end] of changes.entries()) {
    const start = changes[place - 1]

    if (start == null || start == end) {
      continue
    }

    const isEveryoneAtWork = cities.every(function isAtWork(city) {
      return isCityAtWork({ city, homeCity, value: start })
    })

    if (isEveryoneAtWork == false) {
      continue
    }

    const latestHours = sharedHours.at(-1)

    if (latestHours?.end == start) {
      latestHours.end = end
    } else {
      sharedHours.push({ start, end })
    }
  }

  return sharedHours
}

// A ribbon is three days long. It starts at a midnight of the city that lies at
// least half a day before the first moment the line can reach.
export function readFirstMidnight(
  city: TimeZoneCity,
  homeCity: TimeZoneCity,
): number {
  const midnight = keepInDay(homeCity.offset - city.offset)
  const isLateInTheDay = midnight >= MINUTES_IN_DAY / 2

  if (isLateInTheDay) {
    return midnight - 2 * MINUTES_IN_DAY
  }

  return midnight - MINUTES_IN_DAY
}

export function writeTime(minutes: number, words: TimeWords): string {
  const hour = Math.floor(minutes / 60)
  const minuteText = writeTwoDigits(minutes % 60)

  if (words.hourCycle == 'h23') {
    return `${writeTwoDigits(hour)}:${minuteText}`
  }

  if (hour < 12) {
    return `${readHourOnClock(hour)}:${minuteText} ${words.morningLabel}`
  }

  return `${readHourOnClock(hour)}:${minuteText} ${words.afternoonLabel}`
}

// The short form on the ribbon: 9, 18 or 9:30.
export function writeHourMark(minutes: number, hourCycle: HourCycle): string {
  const hour = pickHour(Math.floor(minutes / 60), hourCycle)

  if (minutes % 60 == 0) {
    return String(hour)
  }

  return `${hour}:${writeTwoDigits(minutes % 60)}`
}

export function snapToStep(minutes: number, step: number): number {
  const snappedMinutes = Math.round(minutes / step) * step
  const lastStep = readLastStep(step)

  return Math.min(Math.max(snappedMinutes, 0), lastStep)
}

export function readLastStep(step: number): number {
  return Math.ceil(MINUTES_IN_DAY / step) * step - step
}

// The ribbon follows the finger, so moving it right brings an earlier hour.
export function dragRibbon({
  startMinutes,
  movedX,
  dayWidth,
  direction,
}: RibbonMove): number {
  const movedMinutes = (movedX / dayWidth) * MINUTES_IN_DAY

  if (direction == 'rtl') {
    return startMinutes + movedMinutes
  }

  return startMinutes - movedMinutes
}

export function resistPastTheEnds(minutes: number, step: number): number {
  const lastStep = readLastStep(step)

  if (minutes < 0) {
    return minutes * PULL_PAST_THE_END
  }

  if (minutes > lastStep) {
    return lastStep + (minutes - lastStep) * PULL_PAST_THE_END
  }

  return minutes
}

export function readThrownMinutes(
  minutes: number,
  minutesPerMillisecond: number,
): number {
  return minutes + minutesPerMillisecond * THROW_MILLISECONDS
}

export function readKeyedValue({
  key,
  value,
  step,
  direction,
}: RibbonKey): number | null {
  switch (key) {
    case 'ArrowUp':
      return snapToStep(value + step, step)

    case 'ArrowDown':
      return snapToStep(value - step, step)

    case 'ArrowLeft':
    case 'ArrowRight':
      if (key == pickLaterKey(direction)) {
        return snapToStep(value + step, step)
      }

      return snapToStep(value - step, step)

    case 'Home':
      return 0

    case 'End':
      return readLastStep(step)

    default:
      return null
  }
}

function pickLaterKey(direction: Direction) {
  if (direction == 'rtl') {
    return 'ArrowLeft'
  }

  return 'ArrowRight'
}

function keepInDay(minutes: number): number {
  const daysAway = Math.floor(minutes / MINUTES_IN_DAY)

  return minutes - daysAway * MINUTES_IN_DAY
}

function pickHour(hour: number, hourCycle: HourCycle): number {
  switch (hourCycle) {
    case 'h23':
      return hour

    case 'h12':
      return readHourOnClock(hour)
  }
}

function readHourOnClock(hour: number): number {
  if (hour % 12 == 0) {
    return 12
  }

  return hour % 12
}

function writeTwoDigits(amount: number): string {
  return String(amount).padStart(2, '0')
}
