import { moveSpring, type Spring } from '../motion/moving-marker-shape'
import {
  type CalendarSpan,
  DAYS_IN_WEEK,
  isSameCalendarDay,
  type MonthCell,
} from './calendar-days'

// Counted in days from the first day of the grid. One day has the length 1.
export interface RangeStretch {
  start: number
  end: number
}

export interface RangePose {
  start: Spring
  end: Spring
}

interface RangeMove {
  pose: RangePose
  goal: RangeStretch
  seconds: number
}

// The part of a stretch that lies in one week.
export interface WeekPiece {
  week: number
  start: number
  length: number
  hasStart: boolean
  hasEnd: boolean
}

const RANGE_SPRING = { stiffness: 380, damping: 1 }

// From the first day the grid shows to the last one, without its empty places.
export function readShownDays(
  weeks: readonly (readonly MonthCell[])[],
): RangeStretch {
  const cells = weeks.flat()

  const start = cells.findIndex(function isDay(cell) {
    return cell.kind == 'day'
  })
  const last = cells.findLastIndex(function isDay(cell) {
    return cell.kind == 'day'
  })

  return { start, end: last + 1 }
}

export function readRangeStretch(
  weeks: readonly (readonly MonthCell[])[],
  span: CalendarSpan | null,
): RangeStretch | null {
  const firstDay = weeks[0]?.[0]?.day

  if (span?.from == null || firstDay == null) {
    return null
  }

  const lastDay = span.to ?? span.from
  const shownDays = readShownDays(weeks)
  const one = countDaysBetween(firstDay, span.from)
  const other = countDaysBetween(firstDay, lastDay)
  const start = Math.min(one, other)
  const end = Math.max(one, other) + 1

  // A range that begins or ends in another month runs off this one.
  const shownStart = Math.max(start, shownDays.start - 1)
  const shownEnd = Math.min(end, shownDays.end + 1)

  if (shownStart >= shownEnd) {
    return null
  }

  return { start: shownStart, end: shownEnd }
}

export function createRestingRange(stretch: RangeStretch): RangePose {
  return {
    start: { at: stretch.start, speed: 0 },
    end: { at: stretch.end, speed: 0 },
  }
}

export function moveRange({ pose, goal, seconds }: RangeMove): RangePose {
  return {
    start: moveSpring({
      spring: pose.start,
      goal: goal.start,
      ...RANGE_SPRING,
      seconds,
    }),
    end: moveSpring({
      spring: pose.end,
      goal: goal.end,
      ...RANGE_SPRING,
      seconds,
    }),
  }
}

export function isRangeStill(pose: RangePose, goal: RangeStretch): boolean {
  return (
    Math.abs(pose.start.at - goal.start) < 0.01 &&
    Math.abs(pose.end.at - goal.end) < 0.01
  )
}

// A range that only got longer or shorter moves its end. Another range is a new
// one, and nothing travels between the two.
export function canRangeGrow(
  before: RangeStretch | null,
  after: RangeStretch | null,
): boolean {
  if (before == null || after == null) {
    return false
  }

  return before.start < after.end && after.start < before.end
}

export function splitIntoWeeks(
  stretch: RangeStretch,
  shownDays: RangeStretch,
): readonly WeekPiece[] {
  const weekCount = Math.ceil(shownDays.end / DAYS_IN_WEEK)
  const weeks = Array.from({ length: weekCount }).keys()
  const pieces: WeekPiece[] = []

  for (const week of weeks) {
    const firstPlace = week * DAYS_IN_WEEK
    const weekStart = Math.max(firstPlace, shownDays.start)
    const weekEnd = Math.min(firstPlace + DAYS_IN_WEEK, shownDays.end)
    const start = Math.max(stretch.start, weekStart)
    const end = Math.min(stretch.end, weekEnd)

    if (end > start) {
      pieces.push({
        week,
        start: start - firstPlace,
        length: end - start,
        hasStart: stretch.start >= weekStart,
        hasEnd: stretch.end <= weekEnd,
      })
    }
  }

  return pieces
}

// The one or two days under a piece, each with where it starts inside it.
export function listTouchedDays({ week, start, length }: WeekPiece) {
  const firstPlace = week * DAYS_IN_WEEK
  const weekdays = Array.from({ length: DAYS_IN_WEEK }).keys()
  const touchedWeekdays = Array.from(weekdays).filter(
    function isUnderPiece(weekday) {
      return weekday + 1 > start && weekday < start + length
    },
  )

  return touchedWeekdays.map(function placeDay(weekday) {
    return { place: firstPlace + weekday, start: weekday - start }
  })
}

function countDaysBetween(firstDay: Date, day: Date): number {
  if (isSameCalendarDay(firstDay, day)) {
    return 0
  }

  // Counted in UTC, where no day is an hour longer or shorter.
  const firstNoon = Date.UTC(
    firstDay.getFullYear(),
    firstDay.getMonth(),
    firstDay.getDate(),
  )
  const dayNoon = Date.UTC(day.getFullYear(), day.getMonth(), day.getDate())

  return (dayNoon - firstNoon) / MILLISECONDS_IN_DAY
}

const MILLISECONDS_IN_DAY = 24 * 60 * 60 * 1000
