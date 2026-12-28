import copy from '@/copy/month-picker.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { MonthPickerPage } from '@/pages/month-picker-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Month picker',
    '/components/month-picker',
    copy.description,
  )
}

export default function MonthPickerRoute() {
  return <MonthPickerPage />
}
