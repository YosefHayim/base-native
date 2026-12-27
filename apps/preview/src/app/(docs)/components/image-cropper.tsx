import { writeControlMetadata } from '@/docs/page-metadata'
import { ImageCropperPage } from '@/pages/image-cropper-page'

export function generateMetadata() {
  return writeControlMetadata('Image cropper', '/components/image-cropper')
}

export default function ImageCropperRoute() {
  return <ImageCropperPage />
}
