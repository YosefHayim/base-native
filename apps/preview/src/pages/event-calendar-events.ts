import type { CalendarEvent, EventSource } from 'base-native/event-calendar'

import copy from '@/copy/event-calendar.json'

interface WrittenEvent {
  id: string
  title: string
  from: string
  to: string
  allDay?: boolean
  description?: string
  calendar?: string
}

const CALENDARS: readonly EventSource[] = [
  { name: copy.calendarClasses, color: '#3f74d1' },
  { name: copy.calendarKiln, color: '#c8652f' },
  { name: copy.calendarSchool, color: '#3f74d1' },
  { name: copy.calendarFamily, color: '#8c5fc4' },
]

function readEvent({ from, to, calendar, ...rest }: WrittenEvent) {
  const event: CalendarEvent = {
    ...rest,
    from: new Date(from),
    to: new Date(to),
  }
  const source = CALENDARS.find(function hasName({ name }) {
    return name == calendar
  })

  if (source != null) {
    return { ...event, calendar: source }
  }

  return event
}

// The studio puts its fair first and marks what isn't sure yet.
function markEvent(event: CalendarEvent): CalendarEvent {
  if (event.id == 'fair') {
    return { ...event, variant: 'primary' }
  }

  if (event.id == 'photos') {
    return { ...event, variant: 'outline' }
  }

  return event
}

export const studioEvents = copy.studioEvents.map(readEvent).map(markEvent)
export const familyEvents = copy.familyEvents.map(readEvent)
export const studioNow = new Date('2027-03-09T10:40')
