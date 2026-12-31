import type { SharedWords } from '../design/language'
import { type TimeFormat, writeTime } from './time-picker-words'
import { MINUTES_IN_DAY } from './time-units'
import {
  isWholeDay,
  type OpenHours,
  type OpenStatus,
  readOpenMinutes,
  WEEK_DAYS,
  type WeekDay,
} from './weekly-hours-rules'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    weeklyHours: WeeklyHoursWords
  }
}

export interface WeeklyHoursWords extends Pick<SharedWords, 'copy'> {
  week: string
  closed: string
  wholeDay: string
  addHours: string
  copyHours: string
  copyTo: (day: string) => string
  dayCopied: (day: string) => string
  opens: (day: string, place: number) => string
  closes: (day: string, place: number) => string
  removeHours: (day: string, hours: string) => string
  closesNextDay: (nextDay: string) => string
  sameTime: string
  overlap: string
  runsIntoNextDay: (nextDay: string) => string
  openUntil: (time: string) => string
  openUntilDay: (day: string, time: string) => string
  opensToday: (time: string) => string
  opensOnDay: (day: string, time: string) => string
  alwaysOpen: string
  alwaysClosed: string
}

export const englishWeeklyHoursWords = {
  closed: 'Closed',
  wholeDay: 'Open 24 hours',
  addHours: 'Add hours',
  copyHours: 'Copy to other days',
  copyTo(day: string) {
    return `Copy ${day} to`
  },
  closesNextDay(nextDay: string) {
    return `Closes on ${nextDay}`
  },
  sameTime: 'Opens and closes at the same time',
  overlap: 'Overlaps other hours of this day',
  runsIntoNextDay(nextDay: string) {
    return `Still open when ${nextDay} opens`
  },
  openUntil(time: string) {
    return `Open until ${time}`
  },
  openUntilDay(day: string, time: string) {
    return `Open until ${day}, ${time}`
  },
  opensToday(time: string) {
    return `Closed, opens at ${time}`
  },
  opensOnDay(day: string, time: string) {
    return `Closed, opens ${day} at ${time}`
  },
  alwaysOpen: 'Always open',
  alwaysClosed: 'Closed all week',
  // Only heard, with a screen reader.
  week: 'Opening hours',
  dayCopied(day: string) {
    return `${day} is copied`
  },
  opens(day: string, place: number) {
    return `${day}, hours ${place}, opens`
  },
  closes(day: string, place: number) {
    return `${day}, hours ${place}, closes`
  },
  removeHours(day: string, hours: string) {
    return `Remove ${hours} from ${day}`
  },
}

export function writeDayName(day: WeekDay, locale: string): string {
  return writeDay(day, locale, 'long')
}

export function writeShortDayName(day: WeekDay, locale: string): string {
  return writeDay(day, locale, 'short')
}

function writeDay(day: WeekDay, locale: string, weekday: 'long' | 'short') {
  // The third of January 2027 is a Sunday.
  const exampleDay = new Date(2027, 0, 3 + WEEK_DAYS.indexOf(day))

  return new Intl.DateTimeFormat(locale, { weekday }).format(exampleDay)
}

// These two signs keep the opening time on the left in a right-to-left text,
// where numbers with a dash between them would change places.
const LEFT_TO_RIGHT = '\u2066'
const END_OF_LEFT_TO_RIGHT = '\u2069'

export function writeHours(
  hours: OpenHours,
  format: TimeFormat,
  words: Pick<WeeklyHoursWords, 'wholeDay'>,
): string {
  if (isWholeDay(hours)) {
    return words.wholeDay
  }

  const { opensAt, closesAt } = readOpenMinutes(hours)
  const openingTime = writeTime(opensAt, format)
  const closingTime = writeTime(closesAt % MINUTES_IN_DAY, format)

  return `${LEFT_TO_RIGHT}${openingTime} – ${closingTime}${END_OF_LEFT_TO_RIGHT}`
}

export function writeStatus(
  status: OpenStatus,
  format: TimeFormat,
  words: WeeklyHoursWords,
): string {
  switch (status.kind) {
    case 'always-open':
      return words.alwaysOpen

    case 'always-closed':
      return words.alwaysClosed

    case 'open': {
      const closingTime = writeTime(status.closes.minute, format)
      const closingDay = writeDayName(status.closes.day, format.locale)

      if (status.isWithinOneDay) {
        return words.openUntil(closingTime)
      }

      return words.openUntilDay(closingDay, closingTime)
    }

    case 'closed': {
      const openingTime = writeTime(status.opens.minute, format)
      const openingDay = writeDayName(status.opens.day, format.locale)

      if (status.isToday) {
        return words.opensToday(openingTime)
      }

      return words.opensOnDay(openingDay, openingTime)
    }
  }
}
