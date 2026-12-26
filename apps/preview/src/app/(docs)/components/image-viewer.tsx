import { writeControlMetadata } from '@/docs/page-metadata'
import { ImageViewerPage } from '@/pages/image-viewer-page'

export function generateMetadata() {
  return writeControlMetadata('Image viewer')
}

export default function ImageViewerRoute() {
  return <ImageViewerPage />
}
