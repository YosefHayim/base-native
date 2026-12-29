import copy from '@/copy/places-map.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { PlacesMapPage } from '@/pages/places-map-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Places map',
    '/components/places-map',
    copy.description,
  )
}

export default function PlacesMapRoute() {
  return <PlacesMapPage />
}
