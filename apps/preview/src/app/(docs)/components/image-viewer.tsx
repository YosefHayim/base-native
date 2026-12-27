import { writeControlMetadata } from '@/docs/page-metadata'
import { ImageViewerPage } from '@/pages/image-viewer-page'

export function generateMetadata() {
  return writeControlMetadata('Image viewer', '/components/image-viewer')
}

export default function ImageViewerRoute() {
  return <ImageViewerPage />
}
