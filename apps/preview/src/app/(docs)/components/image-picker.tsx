import { writeControlMetadata } from '@/docs/page-metadata'
import { ImagePickerPage } from '@/pages/image-picker-page'

export function generateMetadata() {
  return writeControlMetadata('Image picker', '/components/image-picker')
}

export default function ImagePickerRoute() {
  return <ImagePickerPage />
}
