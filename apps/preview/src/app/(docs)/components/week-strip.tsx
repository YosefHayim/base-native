import { writeControlMetadata } from '@/docs/page-metadata'
import { WeekStripPage } from '@/pages/week-strip-page'

export function generateMetadata() {
  return writeControlMetadata('Week strip')
}

export default function WeekStripRoute() {
  return <WeekStripPage />
}
