import { MINUTES_IN_HOUR } from '../time-units'
import { addDays, readDayKey } from '../week-strip/days'

export interface TimeSlot {
  // The moment itself, so every time zone shows it right.
  start: Date
  // How many places are left. Three or fewer are written on the time.
  left?: number
  taken?: boolean
}

export type DayPart = 'morning' | 'afternoon' | 'evening'

export type PartRoom = 'free' | 'full' | 'none'

export interface PlacedSlot {
  slot: TimeSlot
  // The day and the time that a clock in the time zone shows.
  dayKey: string
  minutes: number
  part: DayPart
  isFree: boolean
}

export interface DayRoom {
  part: DayPart
  room: PartRoom
}

interface ClockReading {
  dayKey: string
  minutes: number
}

interface DaySpan {
  placedSlots: readonly PlacedSlot[]
  minDate?: Date | undefined
  maxDate?: Date | undefined
}

interface SlotStep {
  rows: readonly (readonly PlacedSlot[])[]
  from: PlacedSlot
  key: string
  isRightToLeft: boolean
}

export const DAY_PARTS: readonly DayPart[] = ['morning', 'afternoon', 'evening']

export const FEW_PLACES = 3

const NOON = 12 * MINUTES_IN_HOUR
const EVENING_START = 17 * MINUTES_IN_HOUR

export function readDayPart(minutes: number): DayPart {
  if (minutes < NOON) {
    return 'morning'
  }

  if (minutes < EVENING_START) {
    return 'afternoon'
  }

  return 'evening'
}

export function isSlotFree(slot: TimeSlot): boolean {
  return slot.taken != true && slot.left != 0
}

export function hasFewLeft(slot: TimeSlot): boolean {
  return slot.left != null && slot.left > 0 && slot.left <= FEW_PLACES
}

// The slots in the order of the clock, each on its day in this time zone.
export function placeSlots(
  slots: readonly TimeSlot[],
  timeZone: string | undefined,
): readonly PlacedSlot[] {
  const readClock = createClock(timeZone)

  const placedSlots = slots.map(function placeSlot(slot) {
    const { dayKey, minutes } = readClock(slot.start)

    return {
      slot,
      dayKey,
      minutes,
      part: readDayPart(minutes),
      isFree: isSlotFree(slot),
    }
  })

  return placedSlots.sort(function compareStarts(left, right) {
    return left.slot.start.getTime() - right.slot.start.getTime()
  })
}

// A time outside the days that the app offers can't be opened or suggested.
export function keepOfferedSlots({
  placedSlots,
  minDate,
  maxDate,
}: DaySpan): readonly PlacedSlot[] {
  return placedSlots.filter(function isOffered({ dayKey }) {
    if (minDate != null && dayKey < readDayKey(minDate)) {
      return false
    }

    return maxDate == null || dayKey <= readDayKey(maxDate)
  })
}

// Every day from the first to the last one, also those without any time. A day
// that is missing would look like a mistake.
export function listSlotDays({
  placedSlots,
  minDate,
  maxDate,
}: DaySpan): readonly Date[] {
  const firstSlot = placedSlots[0]
  const lastSlot = placedSlots[placedSlots.length - 1]
  let firstDay = minDate
  let lastDay = maxDate

  if (firstDay == null && firstSlot != null) {
    firstDay = readDayFromKey(firstSlot.dayKey)
  }

  if (lastDay == null && lastSlot != null) {
    lastDay = readDayFromKey(lastSlot.dayKey)
  }

  if (firstDay == null || lastDay == null) {
    return []
  }

  const lastKey = readDayKey(lastDay)
  const days: Date[] = []
  let day = addDays(firstDay, 0)

  while (readDayKey(day) <= lastKey) {
    days.push(day)
    day = addDays(day, 1)
  }

  return days
}

export function readDayFromKey(dayKey: string): Date {
  return new Date(`${dayKey}T00:00`)
}

export function listSlotsOfDay(
  placedSlots: readonly PlacedSlot[],
  dayKey: string,
): readonly PlacedSlot[] {
  return placedSlots.filter(function isOnDay(placed) {
    return placed.dayKey == dayKey
  })
}

// Which parts of a day still have a free time, for the three marks under it.
export function readDayRooms(
  slotsOfDay: readonly PlacedSlot[],
): readonly DayRoom[] {
  return DAY_PARTS.map(function readRoom(part) {
    const slotsOfPart = slotsOfDay.filter(function isInPart(placed) {
      return placed.part == part
    })

    if (slotsOfPart.length == 0) {
      return { part, room: 'none' }
    }

    if (slotsOfPart.some(isPlacedFree)) {
      return { part, room: 'free' }
    }

    return { part, room: 'full' }
  })
}

export function isPlacedFree(placed: PlacedSlot): boolean {
  return placed.isFree
}

// From a day without room: the first free time after it. After the last one,
// the free time closest before it.
export function findNearestFree(
  placedSlots: readonly PlacedSlot[],
  dayKey: string,
): PlacedSlot | null {
  const freeSlots = placedSlots.filter(isPlacedFree)
  const nextFree = freeSlots.find(function isLater(placed) {
    return placed.dayKey > dayKey
  })

  if (nextFree != null) {
    return nextFree
  }

  const earlierSlots = freeSlots.filter(function isEarlier(placed) {
    return placed.dayKey < dayKey
  })

  return earlierSlots[earlierSlots.length - 1] ?? null
}

// "Tuesday" is clear within a week. Any other day needs its date.
export function isInComingWeek(dayKey: string, fromKey: string): boolean {
  const lastDay = addDays(readDayFromKey(fromKey), 6)

  return dayKey > fromKey && dayKey <= readDayKey(lastDay)
}

export const DAY_GAP = 4
const NARROW_DAY_STEP = 54

interface DayRowIds {
  frameId: string
  rowId: string
  arrowsId: string
}

// How far one day is from the next. In a row that scrolls the last day in view
// is cut in half, so it is plain that more follow.
export function readDayStep(rowWidth: number, dayCount: number): number {
  const contentWidth = dayCount * NARROW_DAY_STEP - DAY_GAP

  if (rowWidth == 0 || contentWidth <= rowWidth) {
    return NARROW_DAY_STEP
  }

  const wholeDays = Math.floor(rowWidth / NARROW_DAY_STEP - 0.5)
  const daysInView = Math.max(wholeDays, 1) + 0.5

  return Math.floor(rowWidth / daysInView)
}

// The same steps as readDayStep, for a row that nobody has measured yet. Its
// frame has the name frameId, the row inside has rowId.
export function writeDayStepRules(ids: DayRowIds, dayCount: number): string[] {
  const contentWidth = dayCount * NARROW_DAY_STEP - DAY_GAP
  const rules = [
    `#${ids.frameId}{container-type:inline-size}`,
    `#${ids.rowId}{width:max-content !important}`,
    `@container (width >= ${contentWidth}px){#${ids.arrowsId}{display:none !important}}`,
  ]

  for (const place of Array.from({ length: dayCount }).keys()) {
    const wholeDays = place + 1
    let narrowest = (wholeDays + 0.5) * NARROW_DAY_STEP
    const tooWide = (wholeDays + 1.5) * NARROW_DAY_STEP

    if (wholeDays == 1) {
      narrowest = 0
    }

    if (narrowest < contentWidth) {
      const end = Math.min(tooWide, contentWidth)
      const step = `round(down,100cqw / ${wholeDays + 0.5},1px)`

      rules.push(
        `@container (${narrowest}px <= width < ${end}px){#${ids.rowId}>*{width:calc(${step} - ${DAY_GAP}px) !important}}`,
      )
    }
  }

  return rules
}

export function splitIntoRows(
  slots: readonly PlacedSlot[],
  columnCount: number,
): readonly (readonly PlacedSlot[])[] {
  const rows: (readonly PlacedSlot[])[] = []
  let restingSlots = slots

  while (restingSlots.length > 0) {
    rows.push(restingSlots.slice(0, columnCount))
    restingSlots = restingSlots.slice(columnCount)
  }

  return rows
}

// Where an arrow key goes. It passes over taken times, and up and down it goes
// to the free time that stands closest to the one above or below.
export function findSlotByKey({
  rows,
  from,
  key,
  isRightToLeft,
}: SlotStep): PlacedSlot | null {
  const freeSlots = rows.flat().filter(isPlacedFree)
  const place = freeSlots.indexOf(from)
  let stepToTheRight = 1

  if (isRightToLeft) {
    stepToTheRight = -1
  }

  switch (key) {
    case 'ArrowRight':
      return freeSlots[place + stepToTheRight] ?? null

    case 'ArrowLeft':
      return freeSlots[place - stepToTheRight] ?? null

    case 'ArrowDown':
      return findInOtherRow(rows, from, 'below')

    case 'ArrowUp':
      return findInOtherRow(rows, from, 'above')

    default:
      return null
  }
}

function findInOtherRow(
  rows: SlotStep['rows'],
  from: PlacedSlot,
  side: 'above' | 'below',
): PlacedSlot | null {
  const rowPlace = rows.findIndex(function holdsStart(row) {
    return row.includes(from)
  })
  const column = rows[rowPlace]?.indexOf(from) ?? 0
  let otherRows = rows.slice(rowPlace + 1)

  if (side == 'above') {
    otherRows = rows.slice(0, rowPlace).reverse()
  }

  const nearestRow = otherRows.find(function hasRoom(row) {
    return row.some(isPlacedFree)
  })

  if (nearestRow == null) {
    return null
  }

  const [closestSlot] = nearestRow
    .filter(isPlacedFree)
    .sort(function compareColumns(left, right) {
      const leftDistance = Math.abs(nearestRow.indexOf(left) - column)
      const rightDistance = Math.abs(nearestRow.indexOf(right) - column)

      return leftDistance - rightDistance
    })

  return closestSlot ?? null
}

// Without a time zone it is the one of the phone.
function createClock(timeZone: string | undefined) {
  if (timeZone == null) {
    return readPhoneClock
  }

  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })

  return function readZoneClock(moment: Date): ClockReading {
    const parts = new Map<string, string>()

    for (const part of formatter.formatToParts(moment)) {
      parts.set(part.type, part.value)
    }

    const hours = Number(parts.get('hour'))
    const minutes = Number(parts.get('minute'))

    return {
      dayKey: `${parts.get('year')}-${parts.get('month')}-${parts.get('day')}`,
      minutes: hours * MINUTES_IN_HOUR + minutes,
    }
  }
}

function readPhoneClock(moment: Date): ClockReading {
  return {
    dayKey: readDayKey(moment),
    minutes: moment.getHours() * MINUTES_IN_HOUR + moment.getMinutes(),
  }
}
