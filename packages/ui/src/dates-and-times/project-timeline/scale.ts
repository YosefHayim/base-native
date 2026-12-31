import { countDaysBetween } from '../event-calendar/times'
import { addDays, startOfWeek } from '../week-strip/days'

export type TimelineZoom = 'days' | 'weeks' | 'months'

export interface TimelineScale {
  zoom: TimelineZoom
  firstDay: Date
  dayCount: number
  dayWidth: number
  width: number
}

export interface TimelineCell {
  day: Date
  start: number
  width: number
}

interface ScaleChoice {
  from: Date
  to: Date
  zoom: TimelineZoom
  weekStartsOn: number
  // As wide as the place it is shown in, at least.
  leastWidth: number
}

interface Point {
  x: number
  y: number
}

const DAY_WIDTHS = { days: 36, weeks: 14, months: 5 }
const DAYS_BEFORE = 7
const DAYS_AFTER = 28
const LINE_GAP = 10
const LEAST_LINE_WIDTH = 10
const LINE_BELOW_BAR = 16
const CORNER = 5

// Whole weeks with some room at both ends, so there is a place to move to.
export function createScale({
  from,
  to,
  zoom,
  weekStartsOn,
  leastWidth,
}: ScaleChoice): TimelineScale {
  const dayWidth = DAY_WIDTHS[zoom]
  const firstDay = startOfWeek(addDays(from, -DAYS_BEFORE), weekStartsOn)
  const neededDays = countDaysBetween(firstDay, to) + DAYS_AFTER
  const visibleDays = leastWidth / dayWidth
  const weeks = Math.ceil(Math.max(neededDays, visibleDays) / 7)
  const dayCount = weeks * 7

  return { zoom, firstDay, dayCount, dayWidth, width: dayCount * dayWidth }
}

export function readDayStart(scale: TimelineScale, day: Date): number {
  return countDaysBetween(scale.firstDay, day) * scale.dayWidth
}

export function listWeekCells(scale: TimelineScale): TimelineCell[] {
  return listCells(scale, function goToNextWeek(day) {
    return addDays(day, 7)
  })
}

export function listDayCells(scale: TimelineScale): TimelineCell[] {
  return listCells(scale, function goToNextDay(day) {
    return addDays(day, 1)
  })
}

export function listMonthCells(scale: TimelineScale): TimelineCell[] {
  return listCells(scale, function goToNextMonth(day) {
    return new Date(day.getFullYear(), day.getMonth() + 1, 1)
  })
}

export function listYearCells(scale: TimelineScale): TimelineCell[] {
  return listCells(scale, function goToNextYear(day) {
    return new Date(day.getFullYear() + 1, 0, 1)
  })
}

function listCells(
  scale: TimelineScale,
  goToNext: (day: Date) => Date,
): TimelineCell[] {
  const cells: TimelineCell[] = []
  const end = addDays(scale.firstDay, scale.dayCount)
  let day = scale.firstDay

  while (day < end) {
    const nextDay = goToNext(day)
    const start = readDayStart(scale, day)
    const stop = Math.min(readDayStart(scale, nextDay), scale.width)

    cells.push({ day, start, width: stop - start })
    day = nextDay
  }

  return cells
}

export function isWeekend(day: Date): boolean {
  return day.getDay() == 0 || day.getDay() == 6
}

// From the end of one task to the start of the next. Where the next one begins
// too early, the line has to go back: around the end, between the two rows, and
// into the start from the front.
export function listLinePoints(from: Point, to: Point): Point[] {
  const distance = to.x - from.x

  // Close together, the line turns in the middle.
  if (distance >= LEAST_LINE_WIDTH) {
    const middleTurn = from.x + Math.min(LINE_GAP, distance / 2)

    return [from, { x: middleTurn, y: from.y }, { x: middleTurn, y: to.y }, to]
  }

  const turn = from.x + LINE_GAP
  // Right below the upper bar, where no name stands.
  const between = Math.min(from.y, to.y) + LINE_BELOW_BAR
  const front = to.x - LINE_GAP

  return [
    from,
    { x: turn, y: from.y },
    { x: turn, y: between },
    { x: front, y: between },
    { x: front, y: to.y },
    to,
  ]
}

export const GRIP_WIDTH = 20
const GRIP_INSIDE_BAR = 14

// How far the grip sticks out behind the bar. A short bar keeps two thirds of
// itself, so a finger can still move it instead of making it longer.
export function readGripOverhang(barWidth: number): number {
  const insideBar = Math.min(GRIP_INSIDE_BAR, barWidth / 3)

  return GRIP_WIDTH - insideBar
}

export function writeRoundPath(points: readonly Point[]): string {
  const parts: string[] = []

  for (const [position, point] of points.entries()) {
    const before = points[position - 1]
    const after = points[position + 1]

    if (before == null) {
      parts.push(`M ${point.x} ${point.y}`)
    } else if (after == null) {
      parts.push(`L ${point.x} ${point.y}`)
    } else {
      const entry = readPointTowards(point, before)
      const exit = readPointTowards(point, after)

      parts.push(`L ${entry.x} ${entry.y}`)
      parts.push(`Q ${point.x} ${point.y} ${exit.x} ${exit.y}`)
    }
  }

  return parts.join(' ')
}

// A corner never takes more than half of a short line.
function readPointTowards(point: Point, other: Point): Point {
  const distance = Math.abs(point.x - other.x) + Math.abs(point.y - other.y)

  if (distance == 0) {
    return point
  }

  const share = Math.min(CORNER, distance / 2) / distance

  return {
    x: point.x + (other.x - point.x) * share,
    y: point.y + (other.y - point.y) * share,
  }
}
