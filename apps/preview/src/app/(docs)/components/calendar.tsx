import { writeControlMetadata } from '@/docs/page-metadata'
import { CalendarPage } from '@/pages/calendar-page'

export function generateMetadata() {
  return writeControlMetadata('Calendar')
}

export default function CalendarRoute() {
  return <CalendarPage />
}
