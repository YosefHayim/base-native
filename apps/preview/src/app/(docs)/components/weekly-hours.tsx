import copy from '@/copy/weekly-hours.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { WeeklyHoursPage } from '@/pages/weekly-hours-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Weekly hours',
    '/components/weekly-hours',
    copy.description,
  )
}

export default function WeeklyHoursRoute() {
  return <WeeklyHoursPage />
}
