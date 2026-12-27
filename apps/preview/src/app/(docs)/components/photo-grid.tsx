import { writeControlMetadata } from '@/docs/page-metadata'
import { PhotoGridPage } from '@/pages/photo-grid-page'

export function generateMetadata() {
  return writeControlMetadata('Photo grid', '/components/photo-grid')
}

export default function PhotoGridRoute() {
  return <PhotoGridPage />
}
