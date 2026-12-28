import copy from '@/copy/image-cropper.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ImageCropperPage } from '@/pages/image-cropper-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Image cropper',
    '/components/image-cropper',
    copy.description,
  )
}

export default function ImageCropperRoute() {
  return <ImageCropperPage />
}
