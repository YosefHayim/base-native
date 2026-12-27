import { writeControlMetadata } from '@/docs/page-metadata'
import { CascadePickerPage } from '@/pages/cascade-picker-page'

export function generateMetadata() {
  return writeControlMetadata('Cascade picker', '/components/cascade-picker')
}

export default function CascadePickerRoute() {
  return <CascadePickerPage />
}
