import type { ScreenBox } from '../day-agenda/drag'
import {
  type AgendaEvent,
  type AgendaTimes,
  changeTimes,
  placeEvents,
  snapToStep,
} from '../day-agenda/places'

export interface HourTask {
  id: string
  title: string
  // How long it takes.
  minutes: number
  // When it begins, in minutes after midnight. Nothing while it waits in the list.
  from?: number | null
  variant?: 'default' | 'primary'
}

export interface FingerPoint {
  x: number
  y: number
}

export type DropZone = 'list' | 'day' | 'nowhere'

interface PlannedTime {
  // The wanted beginning, before it snaps to a step.
  minute: number
  minutes: number
  step: number
  day: AgendaTimes
}

interface PlannedTask {
  from: number
  minutes: number
}

interface PlannedDay {
  step: number
  day: AgendaTimes
}

interface FreeTimeSearch {
  tasks: readonly HourTask[]
  minutes: number
  step: number
  day: AgendaTimes
  earliest: number
}

interface DropPlaces {
  finger: FingerPoint
  list: ScreenBox
  day: ScreenBox
}

interface LandingPlace {
  events: readonly AgendaEvent[]
  id: string
  day: AgendaTimes
  minuteHeight: number
  lanes: ScreenBox
  isRightToLeft: boolean
}

// A finger beside the edge of the day still means the day.
const DAY_MARGIN = 28
const LOWEST_EVENT = 18
const LANE_GAP = 3
const EVENT_GAP = 2

export function listOpenTasks(tasks: readonly HourTask[]): HourTask[] {
  return tasks.filter(function hasNoHour(task) {
    return task.from == null
  })
}

export function listDayEvents(
  tasks: readonly HourTask[],
  day: AgendaTimes,
): AgendaEvent[] {
  const events: AgendaEvent[] = []

  for (const { id, title, minutes, from, variant = 'default' } of tasks) {
    if (from != null) {
      const length = fitLength(minutes, day)

      events.push({ id, title, variant, from, to: from + length })
    }
  }

  return events
}

// A task longer than the whole day fills the day.
export function fitLength(minutes: number, day: AgendaTimes): number {
  return Math.min(minutes, day.to - day.from)
}

// Snaps to a step, and never begins before the day or ends after it.
export function pickBeginning({
  minute,
  minutes,
  step,
  day,
}: PlannedTime): number {
  const latest = day.to - fitLength(minutes, day)
  const beginning = snapToStep(minute, step)

  return Math.max(day.from, Math.min(latest, beginning))
}

// A task that already has an hour moves like any event: it keeps an hour between
// two steps, or one past the end of the day, until it really moves.
export function moveBeginning(
  { from, minutes }: PlannedTask,
  movedMinutes: number,
  { step, day }: PlannedDay,
): number {
  const times = { from, to: from + minutes }
  const moved = changeTimes(times, {
    grip: 'all',
    minutes: movedMinutes,
    step,
    shortest: step,
    day,
  })

  return moved.from
}

// The first hour with enough free time. On a full day it is the first hour,
// and the task stands beside what is there.
export function findFirstFreeTime({
  tasks,
  minutes,
  step,
  day,
  earliest,
}: FreeTimeSearch): number {
  const length = fitLength(minutes, day)
  const events = listDayEvents(tasks, day)
  const firstStep = Math.ceil(Math.max(earliest, day.from) / step) * step

  for (let from = firstStep; from + length <= day.to; from += step) {
    const isTaken = events.some(function sharesTime(event) {
      return event.from < from + length && event.to > from
    })

    if (isTaken == false) {
      return from
    }
  }

  return pickBeginning({ minute: firstStep, minutes, step, day })
}

export function pickDropZone({ finger, list, day }: DropPlaces): DropZone {
  if (isInside(finger, list, 0)) {
    return 'list'
  }

  if (isInside(finger, day, DAY_MARGIN)) {
    return 'day'
  }

  return 'nowhere'
}

function isInside({ x, y }: FingerPoint, box: ScreenBox, margin: number) {
  return (
    x >= box.left - margin &&
    x <= box.left + box.width + margin &&
    y >= box.top - margin &&
    y <= box.top + box.height + margin
  )
}

// Where the agenda draws an event, so a task can fly exactly there.
export function readLandingBox({
  events,
  id,
  day,
  minuteHeight,
  lanes,
  isRightToLeft,
}: LandingPlace): ScreenBox | null {
  const places = placeEvents(events, LOWEST_EVENT / minuteHeight)
  const place = places.find(function isLanding({ event }) {
    return event.id == id
  })

  if (place == null) {
    return null
  }

  const { event, start, share } = place
  const isBesideOther = start + share < 0.999
  const height = Math.max((event.to - event.from) * minuteHeight, LOWEST_EVENT)
  let width = share * lanes.width
  let left = lanes.left + start * lanes.width

  if (isRightToLeft) {
    left = lanes.left + lanes.width - start * lanes.width - width
  }

  if (isBesideOther) {
    width -= LANE_GAP

    if (isRightToLeft) {
      left += LANE_GAP
    }
  }

  return {
    left,
    top: lanes.top + (event.from - day.from) * minuteHeight,
    width,
    height: height - EVENT_GAP,
  }
}
