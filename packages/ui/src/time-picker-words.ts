import { useSyncExternalStore } from 'react'

import { type DayHalf, readHour, readMinute } from './time-picker-rules'

export type Clock = 12 | 24

export interface TimePickerLabels {
  open: string
  title: string
  cancel: string
  confirm: string
  notATime: (example: string) => string
  movedTime: (time: string) => string
}

export interface TimeFormat {
  locale: string
  clock: Clock
}

export const defaultTimeLabels: TimePickerLabels = {
  open: 'Choose a time',
  title: 'Time',
  cancel: 'Cancel',
  confirm: 'Done',
  notATime(example) {
    return `Type a time like ${example}.`
  },
  movedTime(time) {
    return `Set to ${time}, the closest one you can choose.`
  },
}

const BUILD_LOCALE = 'en-US'

// The page is built ahead of time in English. The device's own way of writing
// the time follows right after, so the two never disagree.
export function useTimeFormat(clock: Clock | undefined): TimeFormat {
  const locale = useSyncExternalStore(
    watchNothing,
    readDeviceLocale,
    readBuildLocale,
  )

  return { locale, clock: clock ?? readUsualClock(locale) }
}

export function writeTime(time: number, { locale, clock }: TimeFormat): string {
  return createTimeFormatter(locale, clock).format(toMoment(time))
}

// "AM" and "PM" in the words of the language.
export function writeDayHalf(dayHalf: DayHalf, locale: string): string {
  const exampleTimes = { am: 9 * 60, pm: 15 * 60 }
  const moment = toMoment(exampleTimes[dayHalf])
  const parts = createTimeFormatter(locale, 12).formatToParts(moment)

  const dayHalfPart = parts.find(function isDayHalf(part) {
    return part.type == 'dayPeriod'
  })

  return dayHalfPart?.value ?? dayHalf.toUpperCase()
}

// Korean and Chinese put the half of the day before the hour.
export function isDayHalfFirst(locale: string): boolean {
  const parts = createTimeFormatter(locale, 12).formatToParts(toMoment(0))
  const [firstPart] = parts

  return firstPart?.type == 'dayPeriod'
}

export function readTimeNow(): number {
  const now = new Date()

  return now.getHours() * 60 + now.getMinutes()
}

function readUsualClock(locale: string): Clock {
  const formatter = new Intl.DateTimeFormat(locale, { hour: 'numeric' })

  const hasDayHalf = formatter
    .formatToParts(toMoment(0))
    .some(function isDayHalf(part) {
      return part.type == 'dayPeriod'
    })

  if (hasDayHalf) {
    return 12
  }

  return 24
}

function createTimeFormatter(locale: string, clock: Clock) {
  if (clock == 12) {
    return new Intl.DateTimeFormat(locale, {
      hour: 'numeric',
      minute: '2-digit',
      hourCycle: 'h12',
    })
  }

  return new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
}

// A winter day, because no country changes its clocks on it.
function toMoment(time: number): Date {
  return new Date(2027, 0, 15, readHour(time), readMinute(time))
}

function watchNothing() {
  return function stopWatching() {}
}

function readDeviceLocale() {
  return new Intl.DateTimeFormat().resolvedOptions().locale
}

function readBuildLocale() {
  return BUILD_LOCALE
}
