import {
  type RepeatEnd,
  type RepeatPlace,
  type RepeatRule,
  type RepeatUnit,
  readWeekDay,
  readWeekdayPlace,
} from './repeat-picker-rules'
import { DAYS_IN_WEEK } from './week-strip-days'
import { WEEK_DAYS, type WeekDay } from './weekly-hours-rules'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    repeatPicker: RepeatPickerWords
  }
}

export interface RepeatPickerWords {
  repeats: string
  doesNotRepeat: string
  every: string
  unitName: (unit: RepeatUnit, interval: number) => string
  on: string
  ends: string
  never: string
  onADay: string
  after: string
  times: (count: number) => string
  everyDays: (interval: number) => string
  everyWeeks: (interval: number, days: readonly string[]) => string
  everyMonths: (interval: number, place: string) => string
  everyYears: (interval: number, place: string) => string
  untilDay: (rhythm: string, day: string) => string
  forCount: (rhythm: string, count: number) => string
  dayNumber: (date: number) => string
  lastDay: string
  weekdayPlace: (place: number, weekday: string) => string
  lastWeekday: (weekday: string) => string
  inMonth: (place: string, month: string) => string
  startsOn: (day: string) => string
  keepsOneDay: string
  skipsMonths: string
  skipsYears: string
  endsTooEarly: string
  chooseUnit: string
  choosePlace: string
  chooseEnd: string
}

export const englishRepeatPickerWords = {
  repeats: 'Repeats',
  doesNotRepeat: 'Does not repeat',
  // These three start a line that goes on with a choice: "Every 2 weeks",
  // "On the last Friday", "Ends never".
  every: 'Every',
  on: 'On',
  ends: 'Ends',
  unitName(unit: 'day' | 'week' | 'month' | 'year', interval: number) {
    if (interval == 1) {
      return unit
    }

    return `${unit}s`
  },
  never: 'never',
  onADay: 'on a day',
  after: 'after',
  // Behind the number: "after 10 times".
  times(count: number) {
    if (count == 1) {
      return 'time'
    }

    return 'times'
  },
  everyDays(interval: number) {
    if (interval == 1) {
      return 'Every day'
    }

    return `Every ${interval} days`
  },
  everyWeeks(interval: number, days: readonly string[]) {
    const lastDay = days.at(-1) ?? ''
    let dayList = lastDay

    if (days.length > 1) {
      dayList = `${days.slice(0, -1).join(', ')} and ${lastDay}`
    }

    if (interval == 1) {
      return `Every week on ${dayList}`
    }

    return `Every ${interval} weeks on ${dayList}`
  },
  everyMonths(interval: number, place: string) {
    if (interval == 1) {
      return `Every month on ${place}`
    }

    return `Every ${interval} months on ${place}`
  },
  everyYears(interval: number, place: string) {
    if (interval == 1) {
      return `Every year on ${place}`
    }

    return `Every ${interval} years on ${place}`
  },
  untilDay(rhythm: string, day: string) {
    return `${rhythm}, until ${day}`
  },
  forCount(rhythm: string, count: number) {
    if (count == 1) {
      return `${rhythm}, once`
    }

    return `${rhythm}, ${count} times`
  },
  dayNumber(date: number) {
    return `day ${date}`
  },
  lastDay: 'the last day',
  weekdayPlace(place: number, weekday: string) {
    const placeNames = ['first', 'second', 'third', 'fourth', 'fifth']

    return `the ${placeNames[place - 1]} ${weekday}`
  },
  lastWeekday(weekday: string) {
    return `the last ${weekday}`
  },
  inMonth(place: string, month: string) {
    return `${place} of ${month}`
  },
  // When the first day is not one of the chosen weekdays.
  startsOn(day: string) {
    return `Starts on ${day}`
  },
  keepsOneDay: 'It needs at least one day',
  skipsMonths: 'Months without this day are skipped',
  skipsYears: 'Years without this day are skipped',
  endsTooEarly: 'This ends before the first time',
  // Only heard, with a screen reader.
  chooseUnit: 'Days, weeks, months or years',
  choosePlace: 'Which day',
  chooseEnd: 'When it ends',
}

// More names than these are written short, so the sentence stays one or two lines.
const MOST_LONG_NAMES = 2

// The third of January 2027 is a Sunday.
export function writeWeekDay(
  weekday: WeekDay,
  locale: string | undefined,
  length: 'long' | 'short' | 'narrow',
): string {
  const exampleDay = new Date(2027, 0, 3 + WEEK_DAYS.indexOf(weekday))

  return new Intl.DateTimeFormat(locale, { weekday: length }).format(exampleDay)
}

// Beside a row of days: the first one of the week.
export function writeWeekStart(day: Date, locale: string | undefined): string {
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
  }).format(day)
}

export function writeDate(date: number, locale: string | undefined): string {
  return new Intl.NumberFormat(locale).format(date)
}

// The words after "On", also inside the sentence.
export function writePlace(
  place: RepeatPlace,
  { unit, startDate, locale, words }: PlaceToWrite,
): string {
  const weekday = writeWeekDay(readWeekDay(startDate), locale, 'long')
  const isYearly = unit == 'year'

  if (place == 'date' && isYearly) {
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'long',
    }).format(startDate)
  }

  const placeInMonth = writePlaceInMonth(place, weekday, startDate, words)

  if (isYearly == false) {
    return placeInMonth
  }

  const month = new Intl.DateTimeFormat(locale, { month: 'long' })

  return words.inMonth(placeInMonth, month.format(startDate))
}

interface PlaceToWrite {
  unit: 'month' | 'year'
  startDate: Date
  locale: string | undefined
  words: RepeatPickerWords
}

function writePlaceInMonth(
  place: RepeatPlace,
  weekday: string,
  startDate: Date,
  words: RepeatPickerWords,
): string {
  switch (place) {
    case 'date':
      return words.dayNumber(startDate.getDate())

    case 'last-day':
      return words.lastDay

    case 'weekday':
      return words.weekdayPlace(readWeekdayPlace(startDate), weekday)

    case 'last-weekday':
      return words.lastWeekday(weekday)
  }
}

interface RuleToWrite {
  // Null is an event that happens once.
  rule: RepeatRule | null
  startDate: Date
  locale: string | undefined
  words: RepeatPickerWords
}

// The whole rule as one sentence: "Every 2 weeks on Monday and Thursday, until
// May 3, 2027".
export function writeRepeatSentence({
  rule,
  startDate,
  locale,
  words,
}: RuleToWrite): string {
  if (rule == null) {
    return words.doesNotRepeat
  }

  const rhythm = writeRhythm({ rule, startDate, locale, words })

  return writeWithEnd(rhythm, rule.ends, locale, words)
}

function writeRhythm({
  rule,
  startDate,
  locale,
  words,
}: RuleToWrite & { rule: RepeatRule }): string {
  switch (rule.unit) {
    case 'day':
      return words.everyDays(rule.interval)

    case 'week': {
      const { interval, weekdays, weekStartsOn } = rule
      let nameLength: 'long' | 'short' = 'short'

      if (weekdays.length == DAYS_IN_WEEK && interval == 1) {
        return words.everyDays(interval)
      }

      if (weekdays.length <= MOST_LONG_NAMES) {
        nameLength = 'long'
      }

      const firstPlace = WEEK_DAYS.indexOf(weekStartsOn)
      const daysInOrder = [...weekdays].sort(function comesFirst(one, other) {
        return countDaysFrom(firstPlace, one) - countDaysFrom(firstPlace, other)
      })
      const dayNames = daysInOrder.map(function writeName(weekday) {
        return writeWeekDay(weekday, locale, nameLength)
      })

      return words.everyWeeks(interval, dayNames)
    }

    case 'month':
    case 'year': {
      const { interval, on, unit } = rule
      const place = writePlace(on, { unit, startDate, locale, words })

      if (unit == 'month') {
        return words.everyMonths(interval, place)
      }

      return words.everyYears(interval, place)
    }
  }
}

function countDaysFrom(firstPlace: number, weekday: WeekDay): number {
  const place = WEEK_DAYS.indexOf(weekday)

  return (place - firstPlace + DAYS_IN_WEEK) % DAYS_IN_WEEK
}

function writeWithEnd(
  rhythm: string,
  ends: RepeatEnd,
  locale: string | undefined,
  words: RepeatPickerWords,
): string {
  switch (ends.kind) {
    case 'never':
      return rhythm

    case 'count':
      return words.forCount(rhythm, ends.count)

    case 'day':
      return words.untilDay(rhythm, writeFullDay(ends.day, locale))
  }
}

export function writeFullDay(day: Date, locale: string | undefined): string {
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(day)
}

// With its weekday, because that is what the person just chose.
export function writeFirstDay(day: Date, locale: string | undefined): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(day)
}
