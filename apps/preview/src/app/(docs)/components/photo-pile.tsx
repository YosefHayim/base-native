import { writeControlMetadata } from '@/docs/page-metadata'
import { PhotoPilePage } from '@/pages/photo-pile-page'

export function generateMetadata() {
  return writeControlMetadata('Photo pile', '/components/photo-pile')
}

export default function PhotoPileRoute() {
  return <PhotoPilePage />
}
