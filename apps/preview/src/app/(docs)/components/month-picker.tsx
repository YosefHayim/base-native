import { writeControlMetadata } from '@/docs/page-metadata'
import { MonthPickerPage } from '@/pages/month-picker-page'

export function generateMetadata() {
  return writeControlMetadata('Month picker', '/components/month-picker')
}

export default function MonthPickerRoute() {
  return <MonthPickerPage />
}
