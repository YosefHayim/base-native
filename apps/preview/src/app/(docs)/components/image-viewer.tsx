import copy from '@/copy/image-viewer.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ImageViewerPage } from '@/pages/image-viewer-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Image viewer',
    '/components/image-viewer',
    copy.description,
  )
}

export default function ImageViewerRoute() {
  return <ImageViewerPage />
}
