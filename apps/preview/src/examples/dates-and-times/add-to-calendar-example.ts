import type { EventForCalendar } from 'touchmade/add-to-calendar'

import copy from '@/copy/add-to-calendar.json'

export const dinner: EventForCalendar = {
  id: 'table-482@touchmade.dev',
  title: copy.eventTitle,
  from: new Date('2027-01-04T21:30:00Z'),
  to: new Date('2027-01-05T00:15:00Z'),
  description: copy.eventNotes,
  place: copy.eventPlace,
  url: 'https://touchmade.dev/components/add-to-calendar',
}

export const holiday: EventForCalendar = {
  id: 'holiday-17@touchmade.dev',
  title: copy.holidayTitle,
  from: new Date(2027, 1, 27),
  to: new Date(2027, 1, 28),
  allDay: true,
}

export const endsTooEarly: EventForCalendar = {
  ...dinner,
  to: new Date('2027-01-04T20:00:00Z'),
}
