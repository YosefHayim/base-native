import type { CalendarSpan } from './calendar-days'
import { MONTHS_IN_YEAR } from './calendar-periods'

// How one month looks in a span. The span also shows where it would end while
// somebody points at a month and hasn't pressed it yet.
export type SpanPlace = 'outside' | 'alone' | 'start' | 'middle' | 'end'

interface MonthCount {
  from: Date
  to: Date
}

interface PointedSpan {
  span: CalendarSpan
  pointedMonth: Date | null
}

interface SpanReach {
  month: Date
  span: CalendarSpan
  mostMonths: number | undefined
}

const noSpan: CalendarSpan = { from: null, to: null }

function readMonthNumber(month: Date): number {
  return month.getFullYear() * MONTHS_IN_YEAR + month.getMonth()
}

export function readFirstDay(month: Date): Date {
  return new Date(month.getFullYear(), month.getMonth(), 1)
}

export function readLastDay(month: Date): Date {
  return new Date(month.getFullYear(), month.getMonth() + 1, 0)
}

// Both months count, so March to May is 3.
export function countMonths({ from, to }: MonthCount): number {
  return Math.abs(readMonthNumber(to) - readMonthNumber(from)) + 1
}

// A span is made by its first and its last month, in any order. It holds real
// days, from the first of one month to the last of the other.
export function pickNextSpan(
  span: CalendarSpan | null,
  pressedMonth: Date,
): CalendarSpan {
  const { from, to } = span ?? noSpan

  if (from == null || to != null) {
    return { from: readFirstDay(pressedMonth), to: null }
  }

  if (readMonthNumber(pressedMonth) < readMonthNumber(from)) {
    return { from: readFirstDay(pressedMonth), to: readLastDay(from) }
  }

  return { from: readFirstDay(from), to: readLastDay(pressedMonth) }
}

export function isHalfChosen(span: CalendarSpan | null): boolean {
  return span != null && span.from != null && span.to == null
}

export function readPointedSpan({
  span,
  pointedMonth,
}: PointedSpan): CalendarSpan {
  if (isHalfChosen(span) && pointedMonth != null) {
    return pickNextSpan(span, pointedMonth)
  }

  return span
}

export function readSpanPlace(
  month: Date,
  { from, to }: CalendarSpan,
): SpanPlace {
  if (from == null) {
    return 'outside'
  }

  const monthNumber = readMonthNumber(month)
  const firstNumber = readMonthNumber(from)
  const lastNumber = readMonthNumber(to ?? from)

  if (monthNumber < firstNumber || monthNumber > lastNumber) {
    return 'outside'
  }

  if (firstNumber == lastNumber) {
    return 'alone'
  }

  if (monthNumber == firstNumber) {
    return 'start'
  }

  if (monthNumber == lastNumber) {
    return 'end'
  }

  return 'middle'
}

// The second month of a span can't be further away than the longest span.
export function isInReach({ month, span, mostMonths }: SpanReach): boolean {
  if (mostMonths == null || span.from == null || span.to != null) {
    return true
  }

  return countMonths({ from: span.from, to: month }) <= mostMonths
}
