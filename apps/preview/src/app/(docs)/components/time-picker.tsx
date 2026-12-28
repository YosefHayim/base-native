import copy from '@/copy/time-picker.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { TimePickerPage } from '@/pages/time-picker-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Time picker',
    '/components/time-picker',
    copy.description,
  )
}

export default function TimePickerRoute() {
  return <TimePickerPage />
}
