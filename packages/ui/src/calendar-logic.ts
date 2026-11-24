const WEEK_LENGTH = 7
const FIRST_INDEX = 0
const FIRST_DATE = 1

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

interface MonthParts {
  year: number
  monthIndex: number
  firstWeekday: number
  daysInMonth: number
  daysInPreviousMonth: number
}

interface OutsideDay {
  year: number
  monthIndex: number
  date: number
  showOutsideDays: boolean
}

interface CalendarDayFlags {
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

function listNumbers(count: number, first: number): readonly number[] {
  const isNone = count == 0

  if (isNone) {
    return []
  }

  const nextCount = count - 1
  const nextFirst = first + 1
  const rest = listNumbers(nextCount, nextFirst)

  return [first, ...rest]
}

function readDayStamp(day: Date): number {
  const monthWidth = 12
  const dayWidth = 31
  const yearPart = day.getFullYear() * monthWidth * dayWidth
  const monthPart = day.getMonth() * dayWidth

  return yearPart + monthPart + day.getDate()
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

function readMonthParts(month: Date): MonthParts {
  const year = month.getFullYear()
  const monthIndex = month.getMonth()
  const firstWeekday = new Date(year, monthIndex, 1).getDay()
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const daysInPreviousMonth = new Date(year, monthIndex, 0).getDate()

  return {
    year,
    monthIndex,
    firstWeekday,
    daysInMonth,
    daysInPreviousMonth,
  }
}

function createOutsideCell(outsideDay: OutsideDay): MonthCell {
  const day = new Date(outsideDay.year, outsideDay.monthIndex, outsideDay.date)
  const isHidden = outsideDay.showOutsideDays == false

  if (isHidden) {
    return { kind: 'empty', day }
  }

  return { kind: 'day', day, isOutside: true }
}

function listLeadingCells(
  parts: MonthParts,
  showOutsideDays: boolean,
): readonly MonthCell[] {
  const slots = listNumbers(parts.firstWeekday, FIRST_INDEX)

  function createLeading(slot: number): MonthCell {
    const date = parts.daysInPreviousMonth - parts.firstWeekday + slot + 1

    return createOutsideCell({
      year: parts.year,
      monthIndex: parts.monthIndex - 1,
      date,
      showOutsideDays,
    })
  }

  return slots.map(createLeading)
}

function listInMonthDays(parts: MonthParts): readonly MonthCell[] {
  const dates = listNumbers(parts.daysInMonth, FIRST_DATE)

  function createInMonthDay(date: number): MonthCell {
    const day = new Date(parts.year, parts.monthIndex, date)

    return { kind: 'day', day, isOutside: false }
  }

  return dates.map(createInMonthDay)
}

function listTrailingCells(
  placedCount: number,
  parts: MonthParts,
  showOutsideDays: boolean,
): readonly MonthCell[] {
  const remainder = placedCount % WEEK_LENGTH
  const isRowComplete = remainder == 0

  if (isRowComplete) {
    return []
  }

  const trailingCount = WEEK_LENGTH - remainder
  const slots = listNumbers(trailingCount, FIRST_DATE)

  function createTrailing(slot: number): MonthCell {
    return createOutsideCell({
      year: parts.year,
      monthIndex: parts.monthIndex + 1,
      date: slot,
      showOutsideDays,
    })
  }

  return slots.map(createTrailing)
}

function listMonthCells(
  month: Date,
  showOutsideDays: boolean,
): readonly MonthCell[] {
  const parts = readMonthParts(month)
  const leading = listLeadingCells(parts, showOutsideDays)
  const monthDays = listInMonthDays(parts)
  const placed = [...leading, ...monthDays]
  const trailing = listTrailingCells(placed.length, parts, showOutsideDays)

  return [...placed, ...trailing]
}

function groupIntoWeeks(
  cells: readonly MonthCell[],
): readonly (readonly MonthCell[])[] {
  const weekCount = cells.length / WEEK_LENGTH
  const weekIndexes = listNumbers(weekCount, FIRST_INDEX)

  function createWeek(weekIndex: number): readonly MonthCell[] {
    const start = weekIndex * WEEK_LENGTH
    const end = start + WEEK_LENGTH

    return cells.slice(start, end)
  }

  return weekIndexes.map(createWeek)
}

export function listMonthWeeks(
  month: Date,
  showOutsideDays: boolean,
): readonly (readonly MonthCell[])[] {
  const cells = listMonthCells(month, showOutsideDays)

  return groupIntoWeeks(cells)
}

function orderSpanEnds(from: Date, to: Date): CalendarSpan {
  const isReversed = isDayBefore(to, from)

  if (isReversed) {
    return { from: to, to: from }
  }

  return { from, to }
}

export function pickNextRange(
  span: CalendarSpan | null,
  pressedDay: Date,
): CalendarSpan {
  const isMissingSpan = span == null

  if (isMissingSpan) {
    return { from: pressedDay, to: null }
  }

  const spanFrom = span.from
  const isMissingFrom = spanFrom == null

  if (isMissingFrom) {
    return { from: pressedDay, to: null }
  }

  const spanTo = span.to
  const isMissingTo = spanTo == null

  if (isMissingTo) {
    return orderSpanEnds(spanFrom, pressedDay)
  }

  return { from: pressedDay, to: null }
}

function createBlankFlags(): CalendarDayFlags {
  return {
    isSelected: false,
    isRangeStart: false,
    isRangeEnd: false,
    isRangeMiddle: false,
  }
}

function readOrderedSpan(span: CalendarSpan | null): OrderedSpan | null {
  const isMissingSpan = span == null

  if (isMissingSpan) {
    return null
  }

  const spanFrom = span.from
  const isMissingFrom = spanFrom == null

  if (isMissingFrom) {
    return null
  }

  const spanTo = span.to
  const isMissingTo = spanTo == null

  if (isMissingTo) {
    return { from: spanFrom, to: null }
  }

  const isReversed = isDayBefore(spanTo, spanFrom)

  if (isReversed) {
    return { from: spanTo, to: spanFrom }
  }

  return { from: spanFrom, to: spanTo }
}

function readSingleFlags(
  day: Date,
  selectedDay: Date | null,
): CalendarDayFlags {
  const isMissingDay = selectedDay == null

  if (isMissingDay) {
    return createBlankFlags()
  }

  return {
    isSelected: isSameCalendarDay(day, selectedDay),
    isRangeStart: false,
    isRangeEnd: false,
    isRangeMiddle: false,
  }
}

function readIsMiddle(isAfterStart: boolean, isBeforeEnd: boolean): boolean {
  const isNotAfterStart = isAfterStart == false

  if (isNotAfterStart) {
    return false
  }

  return isBeforeEnd
}

function readRangeFlags(
  day: Date,
  selectedSpan: CalendarSpan | null,
): CalendarDayFlags {
  const ordered = readOrderedSpan(selectedSpan)
  const isMissingSpan = ordered == null

  if (isMissingSpan) {
    return createBlankFlags()
  }

  const isStart = isSameCalendarDay(day, ordered.from)
  const orderedTo = ordered.to
  const isMissingEnd = orderedTo == null

  if (isMissingEnd) {
    return {
      isSelected: false,
      isRangeStart: isStart,
      isRangeEnd: false,
      isRangeMiddle: false,
    }
  }

  const isEnd = isSameCalendarDay(day, orderedTo)
  const isAfterStart = isDayBefore(ordered.from, day)
  const isBeforeEnd = isDayBefore(day, orderedTo)
  const isMiddle = readIsMiddle(isAfterStart, isBeforeEnd)

  return {
    isSelected: false,
    isRangeStart: isStart,
    isRangeEnd: isEnd,
    isRangeMiddle: isMiddle,
  }
}

export function readCalendarDayFlags(
  query: CalendarDayQuery,
): CalendarDayFlags {
  switch (query.mode) {
    case 'single':
      return readSingleFlags(query.day, query.selectedDay)

    case 'range':
      return readRangeFlags(query.day, query.selectedSpan)
  }
}

export function readOpeningMonth(
  selectedDay: Date | null,
  selectedSpan: CalendarSpan | null,
  today: Date,
): Date {
  const hasSelectedDay = selectedDay != null

  if (hasSelectedDay) {
    return readMonthStart(selectedDay)
  }

  const hasSpan = selectedSpan != null

  if (hasSpan == false) {
    return readMonthStart(today)
  }

  const spanFrom = selectedSpan.from
  const hasFrom = spanFrom != null

  if (hasFrom == false) {
    return readMonthStart(today)
  }

  return readMonthStart(spanFrom)
}
