import type { WeekStart } from '../../design/language'
import { readWeekdayNumber } from '../calendar/days'
import { readDayStamp } from '../calendar/periods'
import { DAYS_IN_WEEK, MONTHS_IN_YEAR } from '../time-units'
import {
  addDays,
  listWeekDays,
  readDayKey,
  startOfWeek,
} from '../week-strip/days'
import { WEEK_DAYS, type WeekDay } from '../weekly-hours/rules'

export type RepeatUnit = 'day' | 'week' | 'month' | 'year'

// Which day of the month comes back. The first day says the rest: from Friday,
// January 29 it is day 29, the last day, the fifth Friday or the last Friday.
export type RepeatPlace = 'date' | 'last-day' | 'weekday' | 'last-weekday'

export type RepeatEnd =
  | { kind: 'never' }
  // This day still counts.
  | { kind: 'day'; day: Date }
  // How often in all, with the first time.
  | { kind: 'count'; count: number }

interface EveryRepeat {
  // 2 is every other day, week, month or year.
  interval: number
  ends: RepeatEnd
}

interface DayRepeat extends EveryRepeat {
  unit: 'day'
}

interface WeekRepeat extends EveryRepeat {
  unit: 'week'
  weekdays: readonly WeekDay[]
  // Decides which week a Sunday belongs to, so every second week is the same
  // one in every country.
  weekStartsOn: WeekStart
}

interface MonthRepeat extends EveryRepeat {
  unit: 'month' | 'year'
  on: RepeatPlace
}

export type RepeatRule = DayRepeat | WeekRepeat | MonthRepeat

interface RepeatSearch {
  rule: RepeatRule
  startDate: Date
  // The search ends at whichever comes first.
  mostDays?: number
  lastDay?: Date
}

// A day before the first time or after the last one is outside.
export type RepeatDayState = 'outside' | 'free' | 'repeats'

export interface RepeatWeek {
  id: string
  firstDay: Date
  days: readonly { id: string; state: RepeatDayState }[]
}

// Skipped is a month or a year without the day, such as a February without a
// 31st.
export type RepeatPeriodState = RepeatDayState | 'skipped'

export interface RepeatPeriod {
  id: string
  // The first day of the month, also for a year.
  month: Date
  // Null where nothing repeats.
  day: Date | null
  state: RepeatPeriodState
}

interface RepeatPicture {
  rule: RepeatRule
  startDate: Date
}

export const USUAL_COUNT = 10

// Longer than from one February 29 on a Friday to the next, whatever the
// interval. A rule that finds nothing for so long never will.
const MOST_EMPTY_STEPS = 400

// A daily rule until the year 2050 has fewer days.
const MOST_COUNTED_DAYS = 9999

// Two years of months hold a February without a 29th. Twelve turns of years do too,
// unless the interval is made of whole leap years.
const TURNS_TO_CHECK = { month: 24, year: 12 }

// The days without a time, from the first one on. The first one can be later
// than startDate, which need not be one of the chosen weekdays.
export function listRepeatDays(
  rule: RepeatRule,
  startDate: Date,
  mostDays: number,
): readonly Date[] {
  return searchDays({ rule, startDate, mostDays })
}

// Ask this before you save the rule: it ends before its first time.
export function hasRepeatProblem(rule: RepeatRule, startDate: Date): boolean {
  return listRepeatDays(rule, startDate, 1).length == 0
}

// Days are counted on the calendar and not in hours, so a night on which the
// clock changes loses or doubles nothing.
function searchDays({
  rule,
  startDate,
  mostDays = MOST_COUNTED_DAYS,
  lastDay,
}: RepeatSearch): readonly Date[] {
  const days: Date[] = []
  const firstStamp = readDayStamp(startDate)
  let lastStamp = Number.POSITIVE_INFINITY
  let dayLimit = mostDays

  if (lastDay != null) {
    lastStamp = readDayStamp(lastDay)
  }

  if (rule.ends.kind == 'day') {
    lastStamp = Math.min(lastStamp, readDayStamp(rule.ends.day))
  }

  if (rule.ends.kind == 'count') {
    dayLimit = Math.min(dayLimit, rule.ends.count)
  }

  let step = 0
  let emptySteps = 0

  while (days.length < dayLimit && emptySteps < MOST_EMPTY_STEPS) {
    const daysOfStep = listDaysOfStep(rule, startDate, step).filter(
      function hasStarted(day) {
        return readDayStamp(day) >= firstStamp
      },
    )

    step += 1
    emptySteps += 1

    for (const day of daysOfStep) {
      if (readDayStamp(day) > lastStamp || days.length >= dayLimit) {
        return days
      }

      emptySteps = 0
      days.push(day)
    }
  }

  return days
}

// One step is one interval: the days of that week, or the day of that month.
function listDaysOfStep(
  rule: RepeatRule,
  startDate: Date,
  step: number,
): readonly Date[] {
  const passed = step * readInterval(rule)

  switch (rule.unit) {
    case 'day':
      return [addDays(startDate, passed)]

    case 'week': {
      const firstWeek = startOfWeek(
        startDate,
        readWeekdayNumber(rule.weekStartsOn),
      )
      const week = listWeekDays(addDays(firstWeek, passed * DAYS_IN_WEEK))

      return week.filter(function isChosen(day) {
        return rule.weekdays.includes(readWeekDay(day))
      })
    }

    case 'month':
    case 'year': {
      const month = addMonths(startDate, passed * countMonths(rule.unit))
      const day = findDayInMonth(rule.on, startDate, month)

      if (day == null) {
        return []
      }

      return [day]
    }
  }
}

// An interval from elsewhere may be 0 or empty, and time would then stand still.
function readInterval({ interval }: RepeatRule): number {
  if (Number.isFinite(interval) == false) {
    return 1
  }

  return Math.max(1, Math.floor(interval))
}

function countMonths(unit: 'month' | 'year'): number {
  if (unit == 'year') {
    return MONTHS_IN_YEAR
  }

  return 1
}

function addMonths(day: Date, amount: number): Date {
  return new Date(day.getFullYear(), day.getMonth() + amount, 1)
}

function readLastDayOfMonth(day: Date): Date {
  return new Date(day.getFullYear(), day.getMonth() + 1, 0)
}

export function readWeekDay(day: Date): WeekDay {
  return WEEK_DAYS[day.getDay()] ?? 'sunday'
}

// 2 for the second Friday of its month.
export function readWeekdayPlace(day: Date): number {
  return Math.ceil(day.getDate() / DAYS_IN_WEEK)
}

// Null in a month that is too short for it.
function findDayInMonth(
  place: RepeatPlace,
  startDate: Date,
  month: Date,
): Date | null {
  const lastDay = readLastDayOfMonth(month)

  switch (place) {
    case 'date':
      return pickDate(month, startDate.getDate())

    case 'last-day':
      return lastDay

    case 'weekday': {
      const daysToWeekday =
        (startDate.getDay() - month.getDay() + DAYS_IN_WEEK) % DAYS_IN_WEEK
      const weeksBefore = readWeekdayPlace(startDate) - 1

      return pickDate(month, 1 + daysToWeekday + weeksBefore * DAYS_IN_WEEK)
    }

    case 'last-weekday': {
      const daysSinceWeekday =
        (lastDay.getDay() - startDate.getDay() + DAYS_IN_WEEK) % DAYS_IN_WEEK

      return addDays(lastDay, -daysSinceWeekday)
    }
  }
}

function pickDate(month: Date, date: number): Date | null {
  if (date > readLastDayOfMonth(month).getDate()) {
    return null
  }

  return new Date(month.getFullYear(), month.getMonth(), date)
}

// What this first day can mean. A fifth Friday is always the last one too, and
// that is what people mean by it. What the rule already says stays in the list.
export function listPlaces(
  startDate: Date,
  chosenPlace: RepeatPlace,
): readonly RepeatPlace[] {
  const lastDate = readLastDayOfMonth(startDate).getDate()
  const daysLeft = lastDate - startDate.getDate()
  const places: RepeatPlace[] = ['date', 'last-day', 'weekday', 'last-weekday']

  return places.filter(function isOffered(place) {
    return (
      place == chosenPlace ||
      place == 'date' ||
      (place == 'last-day' && daysLeft == 0) ||
      (place == 'weekday' && readWeekdayPlace(startDate) < 5) ||
      (place == 'last-weekday' && daysLeft < DAYS_IN_WEEK)
    )
  })
}

// The next weeks as rows of days. The rule counts its own weeks, so the rows may
// start on another day than they do.
export function listRepeatWeeks(
  { rule, startDate }: RepeatPicture,
  weekStartsOn: WeekStart,
  weekCount: number,
): readonly RepeatWeek[] {
  const firstWeek = startOfWeek(startDate, readWeekdayNumber(weekStartsOn))
  const lastShownDay = addDays(firstWeek, weekCount * DAYS_IN_WEEK - 1)
  const readState = createStateReader({ rule, startDate }, lastShownDay)

  return Array.from({ length: weekCount }, function describeWeek(_, place) {
    const firstDay = addDays(firstWeek, place * DAYS_IN_WEEK)

    return {
      id: readDayKey(firstDay),
      firstDay,
      days: listWeekDays(firstDay).map(function describeDay(day) {
        return { id: readDayKey(day), state: readState(day) }
      }),
    }
  })
}

// The next months or years, also those that the interval passes over.
export function listRepeatPeriods(
  { rule, startDate }: RepeatPicture,
  periodCount: number,
): readonly RepeatPeriod[] {
  if (rule.unit == 'day' || rule.unit == 'week') {
    return []
  }

  const { on, unit } = rule
  const monthsApart = countMonths(unit)
  const lastMonth = addMonths(startDate, (periodCount - 1) * monthsApart)
  const readState = createStateReader(
    { rule, startDate },
    readLastDayOfMonth(lastMonth),
  )

  return Array.from({ length: periodCount }, function describePeriod(_, place) {
    const month = addMonths(startDate, place * monthsApart)
    const day = findDayInMonth(on, startDate, month)
    const hasItsTurn = place % readInterval(rule) == 0
    let state: RepeatPeriodState = readState(day ?? month)

    if (state == 'free' && day == null && hasItsTurn) {
      state = 'skipped'
    }

    if (state != 'repeats') {
      return { id: readDayKey(month), month, day: null, state }
    }

    return { id: readDayKey(month), month, day, state }
  })
}

// Whether a turn ever falls in a month or a year without the day. The picture
// alone can't tell: February 29 in every sixth year is first missed after it.
export function skipsAnyTurn(rule: RepeatRule, startDate: Date): boolean {
  if (rule.unit == 'day' || rule.unit == 'week') {
    return false
  }

  const checkedTurns = TURNS_TO_CHECK[rule.unit]
  let foundTimes = 0

  for (let turn = 0; turn < checkedTurns; turn += 1) {
    const monthsPassed = turn * readInterval(rule) * countMonths(rule.unit)
    const month = addMonths(startDate, monthsPassed)

    if (hasEndedBefore(rule.ends, month, foundTimes)) {
      return false
    }

    if (findDayInMonth(rule.on, startDate, month) == null) {
      return true
    }

    foundTimes += 1
  }

  return false
}

function hasEndedBefore(ends: RepeatEnd, month: Date, foundTimes: number) {
  switch (ends.kind) {
    case 'never':
      return false

    case 'count':
      return foundTimes >= ends.count

    case 'day':
      return readDayStamp(month) > readDayStamp(ends.day)
  }
}

function createStateReader(
  { rule, startDate }: RepeatPicture,
  lastShownDay: Date,
) {
  const days = searchDays({ rule, startDate, lastDay: lastShownDay })
  const stamps = new Set(days.map(readDayStamp))
  const firstStamp = readDayStamp(startDate)
  let lastStamp = Number.POSITIVE_INFINITY

  if (rule.ends.kind == 'day') {
    lastStamp = readDayStamp(rule.ends.day)
  }

  if (rule.ends.kind == 'count' && days.length >= rule.ends.count) {
    lastStamp = Math.max(...stamps)
  }

  return function readState(day: Date): RepeatDayState {
    const stamp = readDayStamp(day)

    if (stamps.has(stamp)) {
      return 'repeats'
    }

    if (stamp < firstStamp || stamp > lastStamp) {
      return 'outside'
    }

    return 'free'
  }
}

// What the person chose for the other units, so it is there when they come back.
export interface RepeatMemory {
  weekdays: readonly WeekDay[] | null
  on: RepeatPlace
}

interface UnitChange {
  unit: RepeatUnit
  startDate: Date
  weekStartsOn: WeekStart
  memory: RepeatMemory
}

export const emptyMemory: RepeatMemory = { weekdays: null, on: 'date' }

// A rule that starts with the first day and never ends.
export function createRepeatRule({
  unit,
  startDate,
  weekStartsOn,
  memory,
}: UnitChange): RepeatRule {
  const usual = { interval: 1, ends: { kind: 'never' } } as const

  switch (unit) {
    case 'day':
      return { ...usual, unit }

    case 'week': {
      const weekdays = memory.weekdays ?? [readWeekDay(startDate)]

      return { ...usual, unit, weekdays, weekStartsOn }
    }

    case 'month':
    case 'year':
      return { ...usual, unit, on: memory.on }
  }
}

export function rememberChoices(
  rule: RepeatRule,
  memory: RepeatMemory,
): RepeatMemory {
  switch (rule.unit) {
    case 'day':
      return memory

    case 'week':
      return { ...memory, weekdays: rule.weekdays }

    case 'month':
    case 'year':
      return { ...memory, on: rule.on }
  }
}

// Another way to say when it ends keeps the end where it was: 10 times become
// the day of the tenth time, and that day becomes 10 times again.
export function changeEndKind(
  rule: RepeatRule,
  startDate: Date,
  kind: RepeatEnd['kind'],
): RepeatEnd {
  if (kind == rule.ends.kind) {
    return rule.ends
  }

  switch (kind) {
    case 'never':
      return { kind }

    case 'count': {
      if (rule.ends.kind == 'never') {
        return { kind, count: USUAL_COUNT }
      }

      const days = searchDays({ rule, startDate })

      return { kind, count: Math.max(1, days.length) }
    }

    case 'day': {
      let countedRule = rule

      if (rule.ends.kind == 'never') {
        countedRule = { ...rule, ends: { kind: 'count', count: USUAL_COUNT } }
      }

      const lastDay = searchDays({ rule: countedRule, startDate }).at(-1)

      return { kind, day: lastDay ?? startDate }
    }
  }
}

// In the order of the week, whatever order they were pressed in.
export function toggleWeekday(
  weekdays: readonly WeekDay[],
  pressedDay: WeekDay,
): readonly WeekDay[] {
  const wasChosen = weekdays.includes(pressedDay)

  return WEEK_DAYS.filter(function isChosen(day) {
    if (day == pressedDay) {
      return wasChosen == false
    }

    return weekdays.includes(day)
  })
}
