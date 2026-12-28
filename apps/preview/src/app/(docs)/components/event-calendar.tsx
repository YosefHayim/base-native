import copy from '@/copy/event-calendar.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { EventCalendarPage } from '@/pages/event-calendar-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Event calendar',
    '/components/event-calendar',
    copy.description,
  )
}

export default function EventCalendarRoute() {
  return <EventCalendarPage />
}
