import { DAYS_IN_WEEK } from '../../dates-and-times/time-units'
import {
  addDays,
  readDayKey,
  startOfWeek,
} from '../../dates-and-times/week-strip/days'

interface MapRange {
  from: Date
  to: Date
  weekStartsOn: number
}

export interface MapWeek {
  key: string
  // A day outside the range leaves its square empty.
  days: (Date | null)[]
}

interface FingerPath {
  startDay: Date
  startRow: number
  columnsOn: number
  rowsOn: number
}

export const STEP_COUNT = 5

export function listMapWeeks({ from, to, weekStartsOn }: MapRange) {
  const weeks: MapWeek[] = []
  const firstKey = readDayKey(from)
  const lastKey = readDayKey(to)
  let weekStart = startOfWeek(from, weekStartsOn)

  while (readDayKey(weekStart) <= lastKey) {
    const days = [0, 1, 2, 3, 4, 5, 6].map(function toDay(offset) {
      const day = addDays(weekStart, offset)
      const dayKey = readDayKey(day)

      if (dayKey < firstKey || dayKey > lastKey) {
        return null
      }

      return day
    })

    weeks.push({ key: readDayKey(weekStart), days })
    weekStart = addDays(weekStart, 7)
  }

  return weeks
}

// 0 is nothing done, 1 to 5 go from a little to the most.
export function pickStep(amount: number, levels: readonly number[]) {
  if (Number.isNaN(amount) || amount <= 0) {
    return 0
  }

  const reachedLevels = levels.filter(function isReached(level) {
    return amount >= level
  })

  return Math.min(reachedLevels.length + 1, STEP_COUNT)
}

export function spreadLevels(amounts: readonly number[]) {
  const most = Math.max(0, ...amounts)

  return [1, 2, 3, 4].map(function toLevel(share) {
    const justAbove = (most * share) / STEP_COUNT

    return Math.floor(justAbove) + 1
  })
}

// A month is named over the first week that holds its first days, and left out
// when the name before it would run into it.
export function listMonthStarts(weeks: readonly MapWeek[]) {
  const monthStarts = new Map<number, Date>()
  let namedColumn = -3
  let previousMonth = -1

  for (const [column, week] of weeks.entries()) {
    const lastDay = week.days.findLast(function isShown(day) {
      return day != null
    })

    if (lastDay == null || lastDay.getMonth() == previousMonth) {
      continue
    }

    previousMonth = lastDay.getMonth()

    // A first month with only a week or two gives its place to the next one.
    if (namedColumn == 0 && column < 3) {
      monthStarts.delete(0)
      namedColumn = -3
    }

    if (column - namedColumn >= 3) {
      monthStarts.set(column, lastDay)
      namedColumn = column
    }
  }

  return monthStarts
}

// A finger that slides over the map reads the day under it. It never slips from
// the foot of one week to the head of the next.
export function readDayUnderFinger({
  startDay,
  startRow,
  columnsOn,
  rowsOn,
}: FingerPath) {
  const row = Math.min(Math.max(startRow + rowsOn, 0), DAYS_IN_WEEK - 1)
  const daysOn = columnsOn * DAYS_IN_WEEK + row - startRow

  return addDays(startDay, daysOn)
}

export function readDayFromKey(dayKey: string) {
  return new Date(`${dayKey}T00:00`)
}
