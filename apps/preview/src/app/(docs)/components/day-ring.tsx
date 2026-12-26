import { writeControlMetadata } from '@/docs/page-metadata'
import { DayRingPage } from '@/pages/day-ring-page'

export function generateMetadata() {
  return writeControlMetadata('Day ring')
}

export default function DayRingRoute() {
  return <DayRingPage />
}
