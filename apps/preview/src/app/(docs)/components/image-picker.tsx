import copy from '@/copy/image-picker.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ImagePickerPage } from '@/pages/image-picker-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Image picker',
    '/components/image-picker',
    copy.description,
  )
}

export default function ImagePickerRoute() {
  return <ImagePickerPage />
}
