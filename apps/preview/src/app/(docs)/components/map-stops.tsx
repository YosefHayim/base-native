import { writeControlMetadata } from '@/docs/page-metadata'
import { MapStopsPage } from '@/pages/map-stops-page'

export function generateMetadata() {
  return writeControlMetadata('Map stops', '/components/map-stops')
}

export default function MapStopsRoute() {
  return <MapStopsPage />
}
