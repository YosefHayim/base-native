// A time is minutes after midnight, so 9:30 is 570.
export interface AgendaTimes {
  from: number
  to: number
}

export type AgendaVariant = 'default' | 'primary' | 'outline'

export interface AgendaEvent extends AgendaTimes {
  id: string
  title: string
  description?: string
  variant?: AgendaVariant
}

export type AgendaGrip = 'all' | 'end'

interface TimesChange {
  grip: AgendaGrip
  minutes: number
  step: number
  shortest: number
  day: AgendaTimes
}

// Where an event stands across the day: 0 is the start edge, 1 the whole width.
export interface AgendaPlace {
  event: AgendaEvent
  start: number
  share: number
}

interface LanedEvent {
  event: AgendaEvent
  lane: number
}

const SLOT_MINUTES = 30

// How high an hour is, and how far below the top of the agenda the day begins.
export const agendaHourHeights = { sm: 60, md: 80, lg: 96 }
export const agendaFirstLineTop = 10

export function readDay(fromHour: number, toHour: number): AgendaTimes {
  const lastHour = Math.max(toHour, fromHour + 1)

  return { from: fromHour * 60, to: lastHour * 60 }
}

export function listHours(day: AgendaTimes): number[] {
  const hours: number[] = []

  for (let minute = day.from; minute <= day.to; minute += 60) {
    hours.push(minute)
  }

  return hours
}

export function snapToStep(minute: number, step: number): number {
  if (step <= 0) {
    return minute
  }

  return Math.round(minute / step) * step
}

// The free place under a press begins at the step line above the finger.
export function readPressedTime(
  minute: number,
  step: number,
  day: AgendaTimes,
): number {
  const line = snapToStep(minute - step / 2, step)

  return keepBetween(line, day.from, day.to - step)
}

// The free place shown for a new event stops where the next event begins.
export function readSlotEnd(
  minute: number,
  events: readonly AgendaTimes[],
  day: AgendaTimes,
): number {
  let slotEnd = Math.min(minute + SLOT_MINUTES, day.to)

  for (const event of events) {
    if (event.from > minute) {
      slotEnd = Math.min(slotEnd, event.from)
    }
  }

  return slotEnd
}

export function changeTimes(
  times: AgendaTimes,
  { grip, minutes, step, shortest, day }: TimesChange,
): AgendaTimes {
  if (minutes == 0) {
    return times
  }

  // An event may reach over the edge of the shown day. It stays allowed there.
  if (grip == 'end') {
    const reached = snapToStep(times.to + minutes, step)
    const latest = Math.max(day.to, times.to)
    const earliest = Math.min(times.from + shortest, latest)

    return { from: times.from, to: keepBetween(reached, earliest, latest) }
  }

  const length = times.to - times.from
  const reached = snapToStep(times.from + minutes, step)
  const earliest = Math.min(day.from, times.from)
  const latest = Math.max(day.to - length, times.from)
  const from = keepBetween(reached, earliest, latest)

  return { from, to: from + length }
}

export function isSameTimes(one: AgendaTimes, other: AgendaTimes): boolean {
  return one.from == other.from && one.to == other.to
}

export function isInDay(event: AgendaTimes, day: AgendaTimes): boolean {
  return event.from < day.to && event.to > day.from
}

// Events that share time stand side by side. A very short event is drawn
// higher than its time, so it also takes that much room here.
export function placeEvents(
  events: readonly AgendaEvent[],
  leastMinutes: number,
): AgendaPlace[] {
  function readEnd(event: AgendaEvent) {
    return Math.max(event.to, event.from + leastMinutes)
  }

  const eventsByTime = [...events].sort(function startsFirst(one, other) {
    if (one.from == other.from) {
      return readEnd(other) - readEnd(one)
    }

    return one.from - other.from
  })

  const places: AgendaPlace[] = []
  let crowd: AgendaEvent[] = []
  let crowdEnd = 0

  for (const event of eventsByTime) {
    if (crowd.length > 0 && event.from >= crowdEnd) {
      places.push(...placeCrowd(crowd, readEnd))
      crowd = []
      crowdEnd = 0
    }

    crowd.push(event)
    crowdEnd = Math.max(crowdEnd, readEnd(event))
  }

  places.push(...placeCrowd(crowd, readEnd))

  return places
}

// A browser lets go of an event that moves in the page, so while one is in a
// hand all keep the order they had. A new one comes last.
export function keepOrder(
  places: readonly AgendaPlace[],
  orderedIds: readonly string[],
): AgendaPlace[] {
  function readRank({ event }: AgendaPlace) {
    const rank = orderedIds.indexOf(event.id)

    if (rank == -1) {
      return orderedIds.length
    }

    return rank
  }

  return [...places].sort(function wasFirst(one, other) {
    return readRank(one) - readRank(other)
  })
}

function placeCrowd(
  crowd: readonly AgendaEvent[],
  readEnd: (event: AgendaEvent) => number,
): AgendaPlace[] {
  const laneEnds: number[] = []

  const lanedEvents = crowd.map(function takeFirstFreeLane(event): LanedEvent {
    let lane = laneEnds.findIndex(function isFree(laneEnd) {
      return laneEnd <= event.from
    })

    if (lane == -1) {
      lane = laneEnds.length
    }

    laneEnds[lane] = readEnd(event)

    return { event, lane }
  })

  const laneCount = laneEnds.length

  // An event also takes the lanes after it, as far as they are empty.
  function readNextTakenLane({ event, lane }: LanedEvent) {
    const lanesBeside = lanedEvents
      .filter(function sharesTime(other) {
        return (
          other.lane > lane &&
          other.event.from < readEnd(event) &&
          readEnd(other.event) > event.from
        )
      })
      .map(function readLane(other) {
        return other.lane
      })

    return Math.min(laneCount, ...lanesBeside)
  }

  return lanedEvents.map(function describePlace(laned) {
    const nextTakenLane = readNextTakenLane(laned)

    return {
      event: laned.event,
      start: laned.lane / laneCount,
      share: (nextTakenLane - laned.lane) / laneCount,
    }
  })
}

export function writeTime(minute: number): string {
  const hours = Math.floor(minute / 60)
  const minutes = String(minute % 60).padStart(2, '0')

  return `${hours}:${minutes}`
}

// The room beside the day in which the hours are written.
export function readGutterWidth(hourLabels: readonly string[]): number {
  const lengths = hourLabels.map(function readLength(label) {
    return label.length
  })

  return Math.max(...lengths) * 6.5 + 16
}

function keepBetween(minute: number, earliest: number, latest: number): number {
  return Math.max(earliest, Math.min(latest, minute))
}
