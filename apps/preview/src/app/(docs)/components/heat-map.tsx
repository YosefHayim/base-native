import { writeControlMetadata } from '@/docs/page-metadata'
import { HeatMapPage } from '@/pages/heat-map-page'

export function generateMetadata() {
  return writeControlMetadata('Heat map', '/components/heat-map')
}

export default function HeatMapRoute() {
  return <HeatMapPage />
}
