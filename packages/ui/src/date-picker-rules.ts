import { findClosestTime, listAllowedTimes } from './time-picker-rules'

export interface MomentLimits {
  minDate?: Date
  maxDate?: Date
  minuteStep: number
}

const MINUTES_IN_HOUR = 60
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

function isSameDay(day: Date, otherDay: Date): boolean {
  return day.toDateString() == otherDay.toDateString()
}
