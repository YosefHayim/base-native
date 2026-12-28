import { writeControlMetadata } from '@/docs/page-metadata'
import { TimeSlotsPage } from '@/pages/time-slots-page'

export function generateMetadata() {
  return writeControlMetadata('Time slots', '/components/time-slots')
}

export default function TimeSlotsRoute() {
  return <TimeSlotsPage />
}
