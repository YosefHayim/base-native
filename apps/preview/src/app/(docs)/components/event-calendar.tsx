import { writeControlMetadata } from '@/docs/page-metadata'
import { EventCalendarPage } from '@/pages/event-calendar-page'

export function generateMetadata() {
  return writeControlMetadata('Event calendar', '/components/event-calendar')
}

export default function EventCalendarRoute() {
  return <EventCalendarPage />
}
