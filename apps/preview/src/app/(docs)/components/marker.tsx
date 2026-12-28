import copy from '@/copy/marker.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { MarkerPage } from '@/pages/marker-page'

export function generateMetadata() {
  return writeControlMetadata('Marker', '/components/marker', copy.description)
}

export default function MarkerRoute() {
  return <MarkerPage />
}
