import copy from '@/copy/photo-pile.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { PhotoPilePage } from '@/pages/photo-pile-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Photo pile',
    '/components/photo-pile',
    copy.description,
  )
}

export default function PhotoPileRoute() {
  return <PhotoPilePage />
}
