import type { SharedWords } from '../design/language'
import { useLocale } from '../design/locale'
import { type DayHalf, readHour, readMinute } from './time-picker-rules'

export type Clock = 12 | 24

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    timePicker: TimePickerLabels
  }
}

export interface TimePickerLabels extends Pick<SharedWords, 'cancel'> {
  open: string
  title: string
  confirm: string
  notATime: (example: string) => string
  movedTime: (time: string) => string
}

export interface TimeFormat {
  locale: string
  clock: Clock
}

export const englishTimePickerWords = {
  open: 'Choose a time',
  title: 'Time',
  confirm: 'Done',
  notATime(example: string) {
    return `Type a time like ${example}.`
  },
  movedTime(time: string) {
    return `Set to ${time}, the closest one you can choose.`
  },
}

// The wheels need a language with a name, also when the phone decides.
export function useTimeFormat(clock: Clock | undefined): TimeFormat {
  const locale = useLocale() ?? readDeviceLocale()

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

function readDeviceLocale() {
  return new Intl.DateTimeFormat().resolvedOptions().locale
}
