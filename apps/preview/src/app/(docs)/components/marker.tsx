import { writeControlMetadata } from '@/docs/page-metadata'
import { MarkerPage } from '@/pages/marker-page'

export function generateMetadata() {
  return writeControlMetadata('Marker', '/components/marker')
}

export default function MarkerRoute() {
  return <MarkerPage />
}
