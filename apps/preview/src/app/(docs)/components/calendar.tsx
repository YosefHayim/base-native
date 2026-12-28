import copy from '@/copy/calendar.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { CalendarPage } from '@/pages/calendar-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Calendar',
    '/components/calendar',
    copy.description,
  )
}

export default function CalendarRoute() {
  return <CalendarPage />
}
