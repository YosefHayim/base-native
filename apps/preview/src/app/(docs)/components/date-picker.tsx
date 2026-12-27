import { writeControlMetadata } from '@/docs/page-metadata'
import { DatePickerPage } from '@/pages/date-picker-page'

export function generateMetadata() {
  return writeControlMetadata('Date picker', '/components/date-picker')
}

export default function DatePickerRoute() {
  return <DatePickerPage />
}
