import copy from '@/copy/color-picker.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ColorPickerPage } from '@/pages/color-picker-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Color picker',
    '/components/color-picker',
    copy.description,
  )
}

export default function ColorPickerRoute() {
  return <ColorPickerPage />
}
