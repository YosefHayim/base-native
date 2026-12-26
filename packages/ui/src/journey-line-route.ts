export interface JourneyStop {
  id: string
  title: string
  description?: string
  // Minutes after midnight, so 14:52 is 892.
  planned: number
  expected?: number
  skipped?: boolean
}

const SKIPPED_ROW_HEIGHT = 26
const LAST_ROW_HEIGHT = 44

const SHORTEST_LEG = 44
const LONGEST_LEG = 80
const LENGTH_SHARED_BY_PLANNED_TIMES = 240
const LENGTH_PER_LATE_MINUTE = 2
const SHORTEST_LATE_PIECE = 16
const LONGEST_LATE_PIECE = 24

interface Leg {
  length: number
  lateLength: number
  addedMinutes: number
}

export function readArrival(stop: JourneyStop) {
  if (stop.expected == null) {
    return stop.planned
  }

  return stop.expected
}

// A live guess falls between two minutes. People read whole ones.
export function readDelay(stop: JourneyStop) {
  return Math.round(readArrival(stop) - stop.planned)
}

function isServed(stop: JourneyStop) {
  return stop.skipped != true
}

function measureLeg(from: JourneyStop, to: JourneyStop, totalMinutes: number) {
  const plannedMinutes = Math.max(0, to.planned - from.planned)
  const addedMinutes = Math.max(0, readDelay(to) - readDelay(from))

  const plannedShare = plannedMinutes / Math.max(1, totalMinutes)
  const sharedLength = plannedShare * LENGTH_SHARED_BY_PLANNED_TIMES
  const calmLength = Math.min(LONGEST_LEG, sharedLength)
  const plannedLength = Math.max(SHORTEST_LEG, calmLength)

  let lateLength = 0

  if (addedMinutes > 0) {
    const addedLength = addedMinutes * LENGTH_PER_LATE_MINUTE
    const calmAddedLength = Math.min(LONGEST_LATE_PIECE, addedLength)

    lateLength = Math.max(SHORTEST_LATE_PIECE, calmAddedLength)
  }

  return { length: plannedLength + lateLength, lateLength, addedMinutes }
}

// A row is as tall as the way from its dot to the next dot. Skipped stops
// take their short rows out of that way, so the line closes up around them.
function measureRows(stops: JourneyStop[]) {
  const served = stops.filter(isServed)
  const firstMinute = served[0]?.planned || 0
  const lastMinute = served.at(-1)?.planned || 0
  const totalMinutes = lastMinute - firstMinute

  return stops.map(function measureRow(stop, position) {
    const noLeg: Leg = { length: 0, lateLength: 0, addedMinutes: 0 }

    if (stop.skipped) {
      return { stop, height: SKIPPED_ROW_HEIGHT, leg: noLeg }
    }

    const later = stops.slice(position + 1)
    const following = later.find(isServed)

    if (following == null) {
      return { stop, height: LAST_ROW_HEIGHT, leg: noLeg }
    }

    const stopsSkipped = later.indexOf(following)
    const leg = measureLeg(stop, following, totalMinutes)
    const heightLeft = leg.length - stopsSkipped * SKIPPED_ROW_HEIGHT
    const height = Math.max(SHORTEST_LEG + leg.lateLength, heightLeft)

    return { stop, height, leg }
  })
}

function placeRows(stops: JourneyStop[]) {
  let top = 0

  return measureRows(stops).map(function placeRow(row) {
    const placedRow = { ...row, top }

    top += row.height

    return placedRow
  })
}

export function readRoute(stops: JourneyStop[], now: number) {
  const rows = placeRows(stops)

  const servedRows = rows.filter(function isRowServed(row) {
    return isServed(row.stop)
  })

  // Stops are reached in order, so nothing behind an unreached stop is passed.
  let firstAhead = servedRows.findIndex(function isAhead(row) {
    return readArrival(row.stop) > now
  })

  if (firstAhead == -1) {
    firstAhead = servedRows.length
  }

  const passedRows = servedRows.slice(0, firstAhead)
  const departure = passedRows.at(-1)
  const nextRow = servedRows[firstAhead]
  const lastRow = servedRows.at(-1)
  const upcomingRow = nextRow || lastRow

  let travelled = servedRows[0]?.top || 0

  if (departure != null) {
    travelled = departure.top
  }

  if (departure != null && nextRow != null) {
    const legMinutes = readArrival(nextRow.stop) - readArrival(departure.stop)
    const spentMinutes = now - readArrival(departure.stop)
    const share = Math.min(1, spentMinutes / Math.max(1, legMinutes))

    travelled = departure.top + share * (nextRow.top - departure.top)
  }

  let delayMinutes = 0

  if (upcomingRow != null) {
    delayMinutes = readDelay(upcomingRow.stop)
  }

  const passedIds = passedRows.map(function readId(row) {
    return row.stop.id
  })
  const markedRows = rows.map(function markRow(row) {
    return { ...row, isPassed: passedIds.includes(row.stop.id) }
  })

  const stopIds = stops.map(function readStopId(stop) {
    return stop.id
  })

  return {
    stopsKey: stopIds.join(' '),
    rows: markedRows,
    travelled,
    length: lastRow?.top || 0,
    passedCount: passedRows.length,
    servedCount: servedRows.length,
    upcoming: upcomingRow?.stop,
    hasArrived: servedRows.length > 0 && nextRow == null,
    delayMinutes,
  }
}

export type JourneyRoute = ReturnType<typeof readRoute>
export type JourneyRow = JourneyRoute['rows'][number]

export function formatClockTime(minutes: number) {
  const minutesInDay = 24 * 60
  const wholeMinutes = Math.round(minutes)
  const minuteOfDay =
    ((wholeMinutes % minutesInDay) + minutesInDay) % minutesInDay
  const hours = Math.floor(minuteOfDay / 60)
  const restMinutes = minuteOfDay % 60

  return `${String(hours).padStart(2, '0')}:${String(restMinutes).padStart(2, '0')}`
}

export function describeDelay(delayMinutes: number) {
  if (delayMinutes == 0) {
    return 'on time'
  }

  const minutes = Math.abs(delayMinutes)
  let unit = 'minutes'

  if (minutes == 1) {
    unit = 'minute'
  }

  if (delayMinutes < 0) {
    return `${minutes} ${unit} early`
  }

  return `${minutes} ${unit} late`
}
