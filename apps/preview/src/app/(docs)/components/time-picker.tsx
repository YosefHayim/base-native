import { writeControlMetadata } from '@/docs/page-metadata'
import { TimePickerPage } from '@/pages/time-picker-page'

export function generateMetadata() {
  return writeControlMetadata('Time picker')
}

export default function TimePickerRoute() {
  return <TimePickerPage />
}
