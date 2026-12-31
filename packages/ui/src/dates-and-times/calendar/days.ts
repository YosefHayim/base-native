import type { WeekStart } from '../design/language'
import { readDayStamp } from './calendar-periods'
import { DAYS_IN_WEEK } from './time-units'

export interface CalendarSpan {
  from: Date | null
  to: Date | null
}

export type CalendarMode = 'single' | 'range'

interface EmptyMonthCell {
  kind: 'empty'
  day: Date
}

interface FilledMonthCell {
  kind: 'day'
  day: Date
  isOutside: boolean
}

export type MonthCell = EmptyMonthCell | FilledMonthCell

export interface CalendarDayFlags {
  isSelected: boolean
  isRangeStart: boolean
  isRangeEnd: boolean
  isRangeMiddle: boolean
}

interface CalendarDayQuery {
  day: Date
  mode: CalendarMode
  selectedDay: Date | null
  selectedSpan: CalendarSpan | null
}

interface OrderedSpan {
  from: Date
  to: Date | null
}

const unmarkedDay: CalendarDayFlags = {
  isSelected: false,
  isRangeStart: false,
  isRangeEnd: false,
  isRangeMiddle: false,
}

export function isSameCalendarDay(left: Date, right: Date): boolean {
  return readDayStamp(left) == readDayStamp(right)
}

function isDayBefore(left: Date, right: Date): boolean {
  return readDayStamp(left) < readDayStamp(right)
}

export function readMonthStart(day: Date): Date {
  return new Date(day.getFullYear(), day.getMonth(), 1)
}

export function shiftMonth(month: Date, step: 'previous' | 'next'): Date {
  const year = month.getFullYear()
  const monthIndex = month.getMonth()

  switch (step) {
    case 'previous':
      return new Date(year, monthIndex - 1, 1)

    case 'next':
      return new Date(year, monthIndex + 1, 1)
  }
}

// Sunday is day 0 in a Date.
export function readWeekdayNumber(weekday: WeekStart): number {
  switch (weekday) {
    case 'sunday':
      return 0

    case 'monday':
      return 1

    case 'saturday':
      return 6
  }
}

// Whole weeks, so the ends show days of the neighbouring months.
export function listMonthWeeks(
  month: Date,
  showOutsideDays: boolean,
  weekStartsOn: WeekStart = 'sunday',
): readonly (readonly MonthCell[])[] {
  const year = month.getFullYear()
  const monthIndex = month.getMonth()
  const lastDay = new Date(year, monthIndex + 1, 0)
  const weeks: (readonly MonthCell[])[] = []

  const firstWeekday = readMonthStart(month).getDay()
  const daysPassed =
    (firstWeekday - readWeekdayNumber(weekStartsOn) + DAYS_IN_WEEK) %
    DAYS_IN_WEEK
  let weekStart = new Date(year, monthIndex, 1 - daysPassed)

  while (weekStart <= lastDay) {
    const week: MonthCell[] = []

    while (week.length < DAYS_IN_WEEK) {
      const date = weekStart.getDate() + week.length
      const day = new Date(weekStart.getFullYear(), weekStart.getMonth(), date)
      const isOutside = day.getMonth() != monthIndex

      if (isOutside && showOutsideDays == false) {
        week.push({ kind: 'empty', day })
      } else {
        week.push({ kind: 'day', day, isOutside })
      }
    }

    weeks.push(week)
    weekStart = new Date(
      weekStart.getFullYear(),
      weekStart.getMonth(),
      weekStart.getDate() + DAYS_IN_WEEK,
    )
  }

  return weeks
}

export function pickNextRange(
  span: CalendarSpan | null,
  pressedDay: Date,
): CalendarSpan {
  if (span == null || span.from == null || span.to != null) {
    return { from: pressedDay, to: null }
  }

  if (isDayBefore(pressedDay, span.from)) {
    return { from: pressedDay, to: span.from }
  }

  return { from: span.from, to: pressedDay }
}

function readOrderedSpan(span: CalendarSpan | null): OrderedSpan | null {
  if (span == null || span.from == null) {
    return null
  }

  if (span.to != null && isDayBefore(span.to, span.from)) {
    return { from: span.to, to: span.from }
  }

  return { from: span.from, to: span.to }
}

function readRangeFlags(
  day: Date,
  selectedSpan: CalendarSpan | null,
): CalendarDayFlags {
  const span = readOrderedSpan(selectedSpan)

  if (span == null) {
    return unmarkedDay
  }

  const isRangeStart = isSameCalendarDay(day, span.from)

  if (span.to == null) {
    return { ...unmarkedDay, isRangeStart }
  }

  return {
    isSelected: false,
    isRangeStart,
    isRangeEnd: isSameCalendarDay(day, span.to),
    isRangeMiddle: isDayBefore(span.from, day) && isDayBefore(day, span.to),
  }
}

export function readCalendarDayFlags({
  day,
  mode,
  selectedDay,
  selectedSpan,
}: CalendarDayQuery): CalendarDayFlags {
  if (mode == 'range') {
    return readRangeFlags(day, selectedSpan)
  }

  if (selectedDay == null) {
    return unmarkedDay
  }

  return { ...unmarkedDay, isSelected: isSameCalendarDay(day, selectedDay) }
}

export function readOpeningMonth(
  selectedDay: Date | null,
  selectedSpan: CalendarSpan | null,
  today: Date,
): Date {
  if (selectedDay != null) {
    return readMonthStart(selectedDay)
  }

  if (selectedSpan != null && selectedSpan.from != null) {
    return readMonthStart(selectedSpan.from)
  }

  return readMonthStart(today)
}
