import { writeControlMetadata } from '@/docs/page-metadata'
import { MarkerPage } from '@/pages/marker-page'

export function generateMetadata() {
  return writeControlMetadata('Marker')
}

export default function MarkerRoute() {
  return <MarkerPage />
}
