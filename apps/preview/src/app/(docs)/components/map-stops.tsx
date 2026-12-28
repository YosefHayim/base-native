import copy from '@/copy/map-stops.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { MapStopsPage } from '@/pages/map-stops-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Map stops',
    '/components/map-stops',
    copy.description,
  )
}

export default function MapStopsRoute() {
  return <MapStopsPage />
}
