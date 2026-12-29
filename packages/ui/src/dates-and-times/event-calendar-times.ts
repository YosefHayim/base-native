export type CalendarEventVariant = 'default' | 'primary' | 'outline'

export interface CalendarEvent {
  id: string
  title: string
  from: Date
  // The end. An all-day event names its last day here.
  to: Date
  allDay?: boolean
  description?: string
  variant?: CalendarEventVariant
  // Which of several calendars it is from. Without one it stays neutral.
  calendar?: EventSource
}

// Such as work, family or a room. The name is always written or said as well,
// so nobody has to tell calendars apart by their color.
export interface EventSource {
  name: string
  color: string
}

export type EventGrip = 'all' | 'end'

export interface EventMove {
  grip: EventGrip
  dayCount: number
  minutes: number
}

export const MINUTES_IN_DAY = 1440

const MILLISECONDS_IN_DAY = 86400000

// Counted without hours, so a day with a clock change is still one day.
export function countDaysBetween(from: Date, to: Date): number {
  const fromStamp = Date.UTC(
    from.getFullYear(),
    from.getMonth(),
    from.getDate(),
  )
  const toStamp = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate())

  return Math.round((toStamp - fromStamp) / MILLISECONDS_IN_DAY)
}

export function readMinuteOfDay(time: Date): number {
  return time.getHours() * 60 + time.getMinutes()
}

// Minutes below 0 or above a day reach into the days beside it.
export function readTimeOnDay(day: Date, minute: number): Date {
  return new Date(
    day.getFullYear(),
    day.getMonth(),
    day.getDate(),
    0,
    Math.round(minute),
  )
}

export function readLength({ from, to }: CalendarEvent): number {
  const minutes = readMinuteOfDay(to) - readMinuteOfDay(from)

  return countDaysBetween(from, to) * MINUTES_IN_DAY + minutes
}

// Whole days, and anything that fills a day or more, stand in the all-day row.
export function isDayLong(event: CalendarEvent): boolean {
  return event.allDay == true || readLength(event) >= MINUTES_IN_DAY
}

// An event that ends at midnight doesn't touch the day that begins then.
export function readLastDay(event: CalendarEvent): Date {
  const endsAtMidnight = readMinuteOfDay(event.to) == 0

  if (event.allDay || endsAtMidnight == false || readLength(event) <= 0) {
    return event.to
  }

  return readTimeOnDay(event.to, -1)
}

export function isSameTime(one: CalendarEvent, other: CalendarEvent): boolean {
  return (
    one.from.getTime() == other.from.getTime() &&
    one.to.getTime() == other.to.getTime()
  )
}

export function moveEvent(
  event: CalendarEvent,
  move: EventMove,
  step: number,
): CalendarEvent {
  if (isDayLong(event)) {
    return moveByDays(event, move)
  }

  if (move.grip == 'end') {
    return lengthenByMinutes(event, move, step)
  }

  return moveByMinutes(event, move, step)
}

function moveByDays(event: CalendarEvent, { grip, dayCount }: EventMove) {
  const to = addDaysToTime(event.to, dayCount)

  if (grip == 'all') {
    return { ...event, from: addDaysToTime(event.from, dayCount), to }
  }

  if (countDaysBetween(event.from, to) >= 0 && to >= event.from) {
    return { ...event, to }
  }

  return { ...event, to: event.from }
}

function addDaysToTime(time: Date, dayCount: number): Date {
  const minute = readMinuteOfDay(time) + dayCount * MINUTES_IN_DAY

  return readTimeOnDay(time, minute)
}

function moveByMinutes(event: CalendarEvent, move: EventMove, step: number) {
  const length = readLength(event)
  const startMinute = readMinuteOfDay(event.from)
  let latestStart = MINUTES_IN_DAY - step

  // One that reaches over midnight may move on into its second day.
  if (startMinute + length > MINUTES_IN_DAY) {
    latestStart += MINUTES_IN_DAY
  }

  let minute = startMinute

  // An odd time such as 9:07 stays when only the day changes.
  if (move.minutes != 0) {
    const reached = snapToStep(startMinute + move.minutes, step)

    minute = Math.max(0, Math.min(latestStart, reached))
  }

  const from = readTimeOnDay(
    event.from,
    minute + move.dayCount * MINUTES_IN_DAY,
  )

  return {
    ...event,
    from,
    to: readTimeOnDay(from, readMinuteOfDay(from) + length),
  }
}

// It stays one step long at least, and shorter than a whole day.
function lengthenByMinutes(
  event: CalendarEvent,
  { dayCount, minutes }: EventMove,
  step: number,
) {
  if (dayCount == 0 && minutes == 0) {
    return event
  }

  const startMinute = readMinuteOfDay(event.from)
  const endMinute = startMinute + readLength(event)
  const reached = snapToStep(
    endMinute + minutes + dayCount * MINUTES_IN_DAY,
    step,
  )
  const earliest = startMinute + step
  const latest = startMinute + MINUTES_IN_DAY - step
  const end = Math.max(earliest, Math.min(latest, reached))

  return { ...event, to: readTimeOnDay(event.from, end) }
}

export function snapToStep(minute: number, step: number): number {
  return Math.round(minute / step) * step
}
