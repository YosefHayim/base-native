import type { WeekStart } from '../design/language'
import { DIGITS } from '../words-and-labels/characters'
import {
  type RepeatEnd,
  type RepeatPlace,
  type RepeatRule,
  type RepeatUnit,
  readWeekDay,
  readWeekdayPlace,
} from './repeat-picker-rules'
import { addDays } from './week-strip-days'
import { WEEK_DAYS, type WeekDay } from './weekly-hours-rules'

interface RuleTextChoices {
  // The event has a time and not only a day. Calendars then want the end as a
  // moment, which is the end of that day on the clock of this phone.
  hasTime?: boolean
}

interface WeekdayOfMonth {
  weekday: WeekDay
  // -1 is the last one. Null is every one.
  place: number | null
}

type RuleParts = ReadonlyMap<string, string>

const NAME_OF_RULE = 'RRULE:'
const MOST_DIGITS = 6
// MO, TU, WE
const SHORT_NAME_LENGTH = 2

const UNITS_BY_NAME: Readonly<Record<string, RepeatUnit>> = {
  DAILY: 'day',
  WEEKLY: 'week',
  MONTHLY: 'month',
  YEARLY: 'year',
}

const NAMES_BY_UNIT: Readonly<Record<RepeatUnit, string>> = {
  day: 'DAILY',
  week: 'WEEKLY',
  month: 'MONTHLY',
  year: 'YEARLY',
}

const WEEK_STARTS: readonly WeekStart[] = ['sunday', 'monday', 'saturday']

// A rule with any other part, such as BYHOUR, would lose it here.
const KNOWN_PARTS = [
  'FREQ',
  'INTERVAL',
  'COUNT',
  'UNTIL',
  'WKST',
  'BYDAY',
  'BYMONTHDAY',
  'BYMONTH',
  'BYSETPOS',
]

// The rule as calendars write it (RFC 5545): FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,TH.
// Your event has to start on the first day of listRepeatDays.
export function writeRepeatRule(
  rule: RepeatRule,
  startDate: Date,
  { hasTime = false }: RuleTextChoices = {},
): string {
  const parts = [`FREQ=${NAMES_BY_UNIT[rule.unit]}`]

  if (rule.interval > 1) {
    parts.push(`INTERVAL=${rule.interval}`)
  }

  parts.push(...writeDays(rule, startDate))

  if (rule.unit == 'week' && rule.interval > 1) {
    parts.push(`WKST=${writeShortName(rule.weekStartsOn)}`)
  }

  parts.push(...writeEnd(rule.ends, hasTime))

  return parts.join(';')
}

function writeDays(rule: RepeatRule, startDate: Date): readonly string[] {
  switch (rule.unit) {
    case 'day':
      return []

    case 'week':
      return [`BYDAY=${rule.weekdays.map(writeShortName).join(',')}`]

    case 'month':
      return [writePlace(rule.on, startDate)]

    case 'year':
      return [
        `BYMONTH=${startDate.getMonth() + 1}`,
        writePlace(rule.on, startDate),
      ]
  }
}

function writePlace(place: RepeatPlace, startDate: Date): string {
  const shortName = writeShortName(readWeekDay(startDate))

  switch (place) {
    case 'date':
      return `BYMONTHDAY=${startDate.getDate()}`

    case 'last-day':
      return 'BYMONTHDAY=-1'

    case 'weekday':
      return `BYDAY=${readWeekdayPlace(startDate)}${shortName}`

    case 'last-weekday':
      return `BYDAY=-1${shortName}`
  }
}

function writeEnd(ends: RepeatEnd, hasTime: boolean): readonly string[] {
  switch (ends.kind) {
    case 'never':
      return []

    case 'count':
      return [`COUNT=${ends.count}`]

    case 'day':
      return [`UNTIL=${writeLastMoment(ends.day, hasTime)}`]
  }
}

function writeLastMoment(day: Date, hasTime: boolean): string {
  if (hasTime == false) {
    const year = String(day.getFullYear()).padStart(4, '0')
    const month = String(day.getMonth() + 1).padStart(2, '0')
    const date = String(day.getDate()).padStart(2, '0')

    return `${year}${month}${date}`
  }

  const nextMidnight = addDays(day, 1).getTime()
  const lastSecond = new Date(nextMidnight - 1000)
  const [moment = ''] = lastSecond.toISOString().split('.')

  return `${moment.replaceAll('-', '').replaceAll(':', '')}Z`
}

function writeShortName(weekday: WeekDay): string {
  return weekday.slice(0, SHORT_NAME_LENGTH).toUpperCase()
}

// Null for a rule that this control can't show, so your app can keep it as it is
// instead of changing it. startDate is the first day of the event.
export function readRepeatRule(
  ruleText: string,
  startDate: Date,
): RepeatRule | null {
  const parts = splitParts(ruleText)

  if (parts == null) {
    return null
  }

  const unit = UNITS_BY_NAME[parts.get('FREQ') ?? '']
  const interval = readWholeNumber(parts.get('INTERVAL') ?? '1')
  const ends = readEnd(parts, startDate)

  if (unit == null || interval == null || ends == null) {
    return null
  }

  switch (unit) {
    case 'day': {
      if (hasAnyPart(parts, ['BYDAY', 'BYMONTHDAY', 'BYMONTH', 'BYSETPOS'])) {
        return null
      }

      return { unit, interval, ends }
    }

    case 'week': {
      const weekdays = readWeekdays(parts, startDate)
      const weekStartsOn = readWeekStart(parts, interval)

      if (
        weekdays == null ||
        weekStartsOn == null ||
        hasAnyPart(parts, ['BYMONTHDAY', 'BYMONTH', 'BYSETPOS'])
      ) {
        return null
      }

      return { unit, interval, weekdays, weekStartsOn, ends }
    }

    case 'month':
    case 'year': {
      const on = readPlace(parts, startDate)

      if (on == null || isInMonthOfStart(parts, unit, startDate) == false) {
        return null
      }

      return { unit, interval, on, ends }
    }
  }
}

function splitParts(ruleText: string): RuleParts | null {
  const parts = new Map<string, string>()
  const plainText = ruleText.trim().toUpperCase().replace(NAME_OF_RULE, '')

  for (const part of plainText.split(';')) {
    const [name = '', partValue = ''] = part.split('=')

    // Some calendars end the rule with a semicolon.
    if (part == '') {
      continue
    }

    if (KNOWN_PARTS.includes(name) == false || parts.has(name)) {
      return null
    }

    parts.set(name, partValue)
  }

  return parts
}

function hasAnyPart(parts: RuleParts, names: readonly string[]): boolean {
  return names.some(function isThere(name) {
    return parts.has(name)
  })
}

// 1 to 999999. Without a limit a wrong text could ask for years of counting.
function readWholeNumber(digits: string): number | null {
  if (isDigitsOnly(digits) == false || digits.length > MOST_DIGITS) {
    return null
  }

  const amount = Number(digits)

  if (amount == 0) {
    return null
  }

  return amount
}

function isDigitsOnly(text: string): boolean {
  const signs = [...text]

  return (
    signs.length > 0 &&
    signs.every(function isDigit(sign) {
      return DIGITS.includes(sign)
    })
  )
}

function readEnd(parts: RuleParts, startDate: Date): RepeatEnd | null {
  const countText = parts.get('COUNT')
  const untilText = parts.get('UNTIL')

  if (countText != null && untilText != null) {
    return null
  }

  if (countText != null) {
    const count = readWholeNumber(countText)

    if (count == null) {
      return null
    }

    return { kind: 'count', count }
  }

  if (untilText != null) {
    const day = readLastDay(untilText, startDate)

    if (day == null) {
      return null
    }

    return { kind: 'day', day }
  }

  return { kind: 'never' }
}

// 20270503, or 20270503T205959Z. A moment is read on the clock of this phone. When
// it is earlier than the time of the event, that day has no event any more.
function readLastDay(untilText: string, startDate: Date): Date | null {
  const [dateText = '', timeText] = untilText.split('T')
  const writtenDay = readWrittenDay(dateText)

  if (writtenDay == null || timeText == null) {
    return writtenDay
  }

  const lastMoment = readMoment(writtenDay, timeText)

  if (lastMoment == null) {
    return null
  }

  const lastDay = new Date(
    lastMoment.getFullYear(),
    lastMoment.getMonth(),
    lastMoment.getDate(),
  )
  const eventOnLastDay = new Date(lastDay)

  eventOnLastDay.setHours(
    startDate.getHours(),
    startDate.getMinutes(),
    startDate.getSeconds(),
  )

  if (eventOnLastDay > lastMoment) {
    return addDays(lastDay, -1)
  }

  return lastDay
}

function readMoment(writtenDay: Date, timeText: string): Date | null {
  const clockText = timeText.replace('Z', '')

  if (isDigitsOnly(clockText) == false || clockText.length != 6) {
    return null
  }

  const hours = Number(clockText.slice(0, 2))
  const minutes = Number(clockText.slice(2, 4))
  const seconds = Number(clockText.slice(4, 6))

  if (hours > 23 || minutes > 59 || seconds > 59) {
    return null
  }

  const year = writtenDay.getFullYear()
  const month = writtenDay.getMonth()
  const date = writtenDay.getDate()

  if (timeText.endsWith('Z')) {
    return new Date(Date.UTC(year, month, date, hours, minutes, seconds))
  }

  return new Date(year, month, date, hours, minutes, seconds)
}

function readWrittenDay(dateText: string): Date | null {
  if (isDigitsOnly(dateText) == false || dateText.length != 8) {
    return null
  }

  const month = Number(dateText.slice(4, 6))
  const date = Number(dateText.slice(6, 8))
  const day = new Date(Number(dateText.slice(0, 4)), month - 1, date)
  const isRealDay = day.getMonth() == month - 1 && day.getDate() == date

  // February 30 would quietly become a day in March.
  if (isRealDay == false) {
    return null
  }

  return day
}

function readWeekdays(
  parts: RuleParts,
  startDate: Date,
): readonly WeekDay[] | null {
  const daysText = parts.get('BYDAY')

  if (daysText == null) {
    return [readWeekDay(startDate)]
  }

  const readDays = daysText.split(',').map(readWeekdayOfMonth)

  const areAllPlain = readDays.every(function isPlain(readDay) {
    return readDay != null && readDay.place == null
  })

  if (areAllPlain == false) {
    return null
  }

  return WEEK_DAYS.filter(function isWritten(weekday) {
    return readDays.some(function isSame(readDay) {
      return readDay?.weekday == weekday
    })
  })
}

// Without WKST a week starts on Monday. That only matters when weeks are passed
// over, so an every-week rule may start its week on any day.
function readWeekStart(parts: RuleParts, interval: number): WeekStart | null {
  const shortName = parts.get('WKST') ?? 'MO'
  const weekStart = WEEK_STARTS.find(function isWritten(weekday) {
    return writeShortName(weekday) == shortName
  })

  if (weekStart == null && interval == 1) {
    return 'monday'
  }

  return weekStart ?? null
}

// FR, 2FR or -1FR.
function readWeekdayOfMonth(dayText: string): WeekdayOfMonth | null {
  const shortName = dayText.slice(-SHORT_NAME_LENGTH)
  const placeText = dayText.slice(0, -SHORT_NAME_LENGTH)
  const weekday = WEEK_DAYS.find(function isWritten(name) {
    return writeShortName(name) == shortName
  })

  if (weekday == null) {
    return null
  }

  if (placeText == '') {
    return { weekday, place: null }
  }

  const place = Number(placeText)

  if (Number.isInteger(place) == false) {
    return null
  }

  return { weekday, place }
}

// The control follows the first day, so the rule has to mean that same day.
function readPlace(parts: RuleParts, startDate: Date): RepeatPlace | null {
  const dateText = parts.get('BYMONTHDAY')
  const dayText = parts.get('BYDAY')
  const placeText = parts.get('BYSETPOS')

  if (dateText != null && dayText != null) {
    return null
  }

  if (dayText != null) {
    return readWeekdayPlaceOfRule(dayText, placeText, startDate)
  }

  if (placeText != null) {
    return null
  }

  if (dateText == '-1') {
    return 'last-day'
  }

  if (dateText == null || Number(dateText) == startDate.getDate()) {
    return 'date'
  }

  return null
}

// Outlook writes the last Friday as BYDAY=FR;BYSETPOS=-1.
function readWeekdayPlaceOfRule(
  dayText: string,
  placeText: string | undefined,
  startDate: Date,
): RepeatPlace | null {
  const readDay = readWeekdayOfMonth(dayText)

  if (readDay == null || readDay.weekday != readWeekDay(startDate)) {
    return null
  }

  if (readDay.place != null && placeText != null) {
    return null
  }

  const place = readDay.place ?? Number(placeText)

  if (place == -1) {
    return 'last-weekday'
  }

  if (place == readWeekdayPlace(startDate)) {
    return 'weekday'
  }

  return null
}

function isInMonthOfStart(
  parts: RuleParts,
  unit: 'month' | 'year',
  startDate: Date,
): boolean {
  const monthText = parts.get('BYMONTH')

  if (unit == 'month') {
    return monthText == null
  }

  // Without its month, a day of a yearly rule is counted over the whole year.
  if (monthText == null) {
    return hasAnyPart(parts, ['BYDAY', 'BYMONTHDAY']) == false
  }

  return Number(monthText) == startDate.getMonth() + 1
}
