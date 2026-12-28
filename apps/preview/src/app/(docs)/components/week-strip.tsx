import copy from '@/copy/week-strip.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { WeekStripPage } from '@/pages/week-strip-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Week strip',
    '/components/week-strip',
    copy.description,
  )
}

export default function WeekStripRoute() {
  return <WeekStripPage />
}
