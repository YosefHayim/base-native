import copy from '@/copy/developing-photo.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { DevelopingPhotoPage } from '@/pages/developing-photo-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Developing photo',
    '/components/developing-photo',
    copy.description,
  )
}

export default function DevelopingPhotoRoute() {
  return <DevelopingPhotoPage />
}
