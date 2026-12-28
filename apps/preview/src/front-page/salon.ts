import type { AgendaEvent } from 'touchmade/day-agenda'
import type { TimeSlot } from 'touchmade/time-slots'

import copy from './salon-words.json'

export interface SalonVisit {
  serviceId: string
  start: Date | null
  isBooked: boolean
}

// Everything happens in the salon's own time, wherever the page is read.
export const SALON_TIME_ZONE = 'UTC'

function readMoment(date: string, time: string) {
  return new Date(`${date}T${time}:00Z`)
}

export const firstVisit: SalonVisit = {
  serviceId: 'cut',
  start: readMoment('2027-03-18', '14:30'),
  isBooked: false,
}

export const salonSlots = copy.days.flatMap(function readDay({
  date,
  free,
  taken,
}): TimeSlot[] {
  const freeSlots = free.map(function readFree(time) {
    return { start: readMoment(date, time) }
  })

  const takenSlots = taken.map(function readTaken(time) {
    return { start: readMoment(date, time), taken: true }
  })

  return [...freeSlots, ...takenSlots]
})

export function findService(serviceId: string) {
  const service = copy.services.find(function hasId({ id }) {
    return id == serviceId
  })

  if (service == null) {
    throw new Error(`The salon has no service called ${serviceId}.`)
  }

  return service
}

// The owner's day, with the new client once the visit is booked.
export function listDiaryEvents(visit: SalonVisit): AgendaEvent[] {
  const { start, serviceId, isBooked } = visit

  if (start == null) {
    return []
  }

  const date = start.toISOString().slice(0, 10)
  const salonDay = copy.days.find(function isDate(day) {
    return day.date == date
  })

  if (salonDay == null) {
    return []
  }

  const events = salonDay.visits.map(function readVisit(earlierVisit) {
    return createEvent({ ...earlierVisit, variant: 'default' })
  })

  if (isBooked == false) {
    return events
  }

  const from = start.getUTCHours() * 60 + start.getUTCMinutes()
  const newEvent = createEvent({
    title: copy.client,
    serviceId,
    from,
    variant: 'primary',
  })

  return [...events, newEvent]
}

interface BookedVisit {
  title: string
  serviceId: string
  from: number
  variant: 'primary' | 'default'
}

function createEvent({
  title,
  serviceId,
  from,
  variant,
}: BookedVisit): AgendaEvent {
  const service = findService(serviceId)

  return {
    id: title,
    title,
    description: service.name,
    from,
    to: from + service.minutes,
    variant,
  }
}

// 14:30
export function writeTime(start: Date) {
  return start.toISOString().slice(11, 16)
}

// Thursday
export function writeWeekday(start: Date) {
  return writeDay(start, { weekday: 'long' })
}

// Thursday 18 March
export function writeDate(start: Date) {
  return writeDay(start, { weekday: 'long', day: 'numeric', month: 'long' })
}

function writeDay(start: Date, parts: Intl.DateTimeFormatOptions) {
  const dayFormat = new Intl.DateTimeFormat('en-GB', {
    ...parts,
    timeZone: SALON_TIME_ZONE,
  })

  return dayFormat.format(start)
}
