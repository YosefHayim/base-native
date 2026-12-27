import { writeControlMetadata } from '@/docs/page-metadata'
import { MapStopsPage } from '@/pages/map-stops-page'

export function generateMetadata() {
  return writeControlMetadata('Map stops')
}

export default function MapStopsRoute() {
  return <MapStopsPage />
}
