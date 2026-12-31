import { placeEvents } from './day-agenda-places'
import {
  type CalendarEvent,
  countDaysBetween,
  isDayLong,
  readLastDay,
  readLength,
  readMinuteOfDay,
} from './event-calendar-times'
import { MINUTES_IN_DAY } from './time-units'

// The part of an event that lies in one day. One over midnight has two.
export interface EventPiece {
  id: string
  event: CalendarEvent
  column: number
  from: number
  to: number
  isStart: boolean
  isEnd: boolean
}

// Where a piece stands across its day: 0 is the start edge, 1 the whole width.
export interface PlacedPiece extends EventPiece {
  start: number
  share: number
}

// An event as a bar in a row of days.
export interface EventBar {
  event: CalendarEvent
  firstColumn: number
  lastColumn: number
  lane: number
  startsBefore: boolean
  endsAfter: boolean
}

interface ShownBars {
  bars: readonly EventBar[]
  // How many events every day keeps back.
  hiddenCounts: readonly number[]
}

export function cutIntoPieces(
  events: readonly CalendarEvent[],
  days: readonly Date[],
): EventPiece[] {
  const pieces: EventPiece[] = []

  for (const event of events) {
    if (isDayLong(event)) {
      continue
    }

    for (const [column, day] of days.entries()) {
      const daysToStart = countDaysBetween(day, event.from)
      const start = daysToStart * MINUTES_IN_DAY + readMinuteOfDay(event.from)
      const end = start + readLength(event)
      const isMoment = start == end && daysToStart == 0
      const touchesDay = start < MINUTES_IN_DAY && end > 0

      if (touchesDay || isMoment) {
        pieces.push({
          id: `${event.id} ${daysToStart}`,
          event,
          column,
          from: Math.max(start, 0),
          to: Math.min(end, MINUTES_IN_DAY),
          isStart: start >= 0,
          isEnd: end <= MINUTES_IN_DAY,
        })
      }
    }
  }

  return pieces
}

// Pieces of one day that share time stand side by side.
export function placePieces(
  pieces: readonly EventPiece[],
  leastMinutes: number,
): PlacedPiece[] {
  const placedPieces: PlacedPiece[] = []

  const columns = new Set(
    pieces.map(function readColumn(piece) {
      return piece.column
    }),
  )

  for (const column of columns) {
    const piecesOfDay = pieces.filter(function isInColumn(piece) {
      return piece.column == column
    })

    const agendaEvents = piecesOfDay.map(function toAgendaEvent(piece) {
      const { id, from, to, event } = piece

      return { id, from, to, title: event.title }
    })

    for (const place of placeEvents(agendaEvents, leastMinutes)) {
      const piece = piecesOfDay.find(function hasId({ id }) {
        return id == place.event.id
      })

      if (piece != null) {
        placedPieces.push({ ...piece, start: place.start, share: place.share })
      }
    }
  }

  return placedPieces
}

// Bars that share a day get lanes of their own. The longest lies on top, and
// whole days come before events with a time.
export function placeBars(
  events: readonly CalendarEvent[],
  days: readonly Date[],
): EventBar[] {
  const firstDay = days[0]

  if (firstDay == null) {
    return []
  }

  const lastPossibleColumn = days.length - 1
  const bars: EventBar[] = []

  for (const event of events) {
    const startColumn = countDaysBetween(firstDay, event.from)
    const endColumn = readEndColumn(event, firstDay)

    if (startColumn > lastPossibleColumn || endColumn < 0) {
      continue
    }

    bars.push({
      event,
      firstColumn: Math.max(startColumn, 0),
      lastColumn: Math.min(endColumn, lastPossibleColumn),
      lane: 0,
      startsBefore: startColumn < 0,
      endsAfter: endColumn > lastPossibleColumn,
    })
  }

  const laneEnds: number[] = []

  return bars.sort(compareBars).map(function takeFirstFreeLane(bar) {
    let lane = laneEnds.findIndex(function isFree(laneEnd) {
      return laneEnd < bar.firstColumn
    })

    if (lane == -1) {
      lane = laneEnds.length
    }

    laneEnds[lane] = bar.lastColumn

    return { ...bar, lane }
  })
}

// An evening that ends after midnight belongs to the day it began.
function readEndColumn(event: CalendarEvent, firstDay: Date): number {
  if (isDayLong(event)) {
    return countDaysBetween(firstDay, readLastDay(event))
  }

  return countDaysBetween(firstDay, event.from)
}

function compareBars(one: EventBar, other: EventBar): number {
  if (one.firstColumn != other.firstColumn) {
    return one.firstColumn - other.firstColumn
  }

  const lengthGap = readColumnCount(other) - readColumnCount(one)

  if (lengthGap != 0) {
    return lengthGap
  }

  if (isDayLong(one.event) != isDayLong(other.event)) {
    return Number(isDayLong(other.event)) - Number(isDayLong(one.event))
  }

  return one.event.from.getTime() - other.event.from.getTime()
}

function readColumnCount({ firstColumn, lastColumn }: EventBar): number {
  return lastColumn - firstColumn + 1
}

// A day with too many events gives its last line to the words "3 more".
export function limitBars(
  bars: readonly EventBar[],
  columnCount: number,
  laneLimit: number,
): ShownBars {
  const crowdedColumns = new Set<number>()

  for (const bar of bars) {
    if (bar.lane >= laneLimit) {
      for (const column of listColumns(bar)) {
        crowdedColumns.add(column)
      }
    }
  }

  function isHidden(bar: EventBar) {
    if (bar.lane < laneLimit - 1) {
      return false
    }

    return listColumns(bar).some(function isCrowded(column) {
      return crowdedColumns.has(column)
    })
  }

  const hiddenCounts = Array.from({ length: columnCount }, function none() {
    return 0
  })

  for (const bar of bars.filter(isHidden)) {
    for (const column of listColumns(bar)) {
      hiddenCounts[column] = (hiddenCounts[column] ?? 0) + 1
    }
  }

  const shownBars = bars.filter(function isShown(bar) {
    return isHidden(bar) == false
  })

  return { bars: shownBars, hiddenCounts }
}

function listColumns(bar: EventBar): number[] {
  return Array.from({ length: readColumnCount(bar) }, function read(_, offset) {
    return bar.firstColumn + offset
  })
}

export function countLanes(bars: readonly EventBar[]): number {
  let laneCount = 0

  for (const bar of bars) {
    laneCount = Math.max(laneCount, bar.lane + 1)
  }

  return laneCount
}

export function listEventsOfDay(
  events: readonly CalendarEvent[],
  day: Date,
): CalendarEvent[] {
  return placeBars(events, [day]).map(function readEvent(bar) {
    return bar.event
  })
}

// A phone has no room for seven days with hours, so it shows a few of them.
export function pickShownDays(
  weekDays: readonly Date[],
  chosenColumn: number,
  dayCount: number,
): readonly Date[] {
  const latestStart = Math.max(0, weekDays.length - dayCount)
  const start = Math.max(0, Math.min(latestStart, chosenColumn))

  return weekDays.slice(start, start + dayCount)
}
