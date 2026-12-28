import copy from '@/copy/gradient-picker.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { GradientPickerPage } from '@/pages/gradient-picker-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Gradient picker',
    '/components/gradient-picker',
    copy.description,
  )
}

export default function GradientPickerRoute() {
  return <GradientPickerPage />
}
