import { writeControlMetadata } from '@/docs/page-metadata'
import { WheelPickerPage } from '@/pages/wheel-picker-page'

export function generateMetadata() {
  return writeControlMetadata('Wheel picker', '/components/wheel-picker')
}

export default function WheelPickerRoute() {
  return <WheelPickerPage />
}
