import copy from '@/copy/time-slots.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { TimeSlotsPage } from '@/pages/time-slots-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Time slots',
    '/components/time-slots',
    copy.description,
  )
}

export default function TimeSlotsRoute() {
  return <TimeSlotsPage />
}
