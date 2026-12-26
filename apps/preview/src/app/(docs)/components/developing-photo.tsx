import { writeControlMetadata } from '@/docs/page-metadata'
import { DevelopingPhotoPage } from '@/pages/developing-photo-page'

export function generateMetadata() {
  return writeControlMetadata('Developing photo')
}

export default function DevelopingPhotoRoute() {
  return <DevelopingPhotoPage />
}
