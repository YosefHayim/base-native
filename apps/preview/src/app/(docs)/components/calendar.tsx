import { writeControlMetadata } from '@/docs/page-metadata'
import { CalendarPage } from '@/pages/calendar-page'

export function generateMetadata() {
  return writeControlMetadata('Calendar', '/components/calendar')
}

export default function CalendarRoute() {
  return <CalendarPage />
}
