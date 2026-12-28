import copy from '@/copy/heat-map.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { HeatMapPage } from '@/pages/heat-map-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Heat map',
    '/components/heat-map',
    copy.description,
  )
}

export default function HeatMapRoute() {
  return <HeatMapPage />
}
