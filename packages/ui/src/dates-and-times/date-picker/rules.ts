import type { CalendarSpan } from '../calendar/days'
import { isPeriodAllowed } from '../calendar/periods'
import { findClosestTime, listAllowedTimes } from '../time-picker/rules'
import { MINUTES_IN_HOUR } from '../time-units'

export interface DateLimits {
  minDate?: Date
  maxDate?: Date
}

export interface MomentLimits extends DateLimits {
  minuteStep: number
}

const MIDNIGHT = 0

export function readTimeOfDay(moment: Date): number {
  return moment.getHours() * MINUTES_IN_HOUR + moment.getMinutes()
}

// Only the first and the last day have fewer times. A last day that is given
// without a time, so at midnight, can be used until its end.
export function readTimeLimits(day: Date | null, limits: MomentLimits) {
  const { minDate, maxDate, minuteStep } = limits
  let earliest: number | null = null
  let latest: number | null = null

  if (day != null && minDate != null && isSameDay(day, minDate)) {
    earliest = readTimeOfDay(minDate)
  }

  if (day != null && maxDate != null && isSameDay(day, maxDate)) {
    const lastTime = readTimeOfDay(maxDate)

    if (lastTime != MIDNIGHT) {
      latest = lastTime
    }
  }

  return { minuteStep, earliest, latest }
}

// The day and the time as one moment. A time that this day doesn't have moves
// to its closest one.
export function joinDayAndTime(
  day: Date,
  time: number,
  limits: MomentLimits,
): Date | null {
  const allowedTimes = listAllowedTimes(readTimeLimits(day, limits))
  const closestTime = findClosestTime(time, allowedTimes)

  if (closestTime == null) {
    return null
  }

  return new Date(
    day.getFullYear(),
    day.getMonth(),
    day.getDate(),
    Math.floor(closestTime / MINUTES_IN_HOUR),
    closestTime % MINUTES_IN_HOUR,
  )
}

// The last days up to today, with today as one of them.
// Both ends are days without a time, as when they are chosen in the calendar.
export function readLastDays(dayCount: number, now: Date): CalendarSpan {
  const year = now.getFullYear()
  const month = now.getMonth()
  const today = now.getDate()

  return {
    from: new Date(year, month, today - dayCount + 1),
    to: new Date(year, month, today),
  }
}

// All of its days can be chosen, because the limits have no gaps.
export function isSpanAllowed(
  { from, to }: CalendarSpan,
  limits: DateLimits,
): boolean {
  if (from == null || to == null) {
    return false
  }

  return (
    isPeriodAllowed('days', from, limits) && isPeriodAllowed('days', to, limits)
  )
}

export function isSameSpan(
  span: CalendarSpan | null,
  otherSpan: CalendarSpan | null,
): boolean {
  const hasSameFirstDay = isSameDayOrNone(span?.from, otherSpan?.from)
  const hasSameLastDay = isSameDayOrNone(span?.to, otherSpan?.to)

  return hasSameFirstDay && hasSameLastDay
}

function isSameDayOrNone(
  day: Date | null | undefined,
  otherDay: Date | null | undefined,
): boolean {
  if (day == null || otherDay == null) {
    return day == otherDay
  }

  return isSameDay(day, otherDay)
}

export function writeLongDay(day: Date, locale: string | undefined): string {
  return day.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// Who can't see the leaf of the calendar hears its weekday here.
export function writeSpokenDay(day: Date, locale: string | undefined): string {
  return day.toLocaleDateString(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function isSameDay(day: Date, otherDay: Date): boolean {
  return day.toDateString() == otherDay.toDateString()
}
