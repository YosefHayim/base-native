import { writeControlMetadata } from '@/docs/page-metadata'
import { BodyMapPage } from '@/pages/body-map-page'

export function generateMetadata() {
  return writeControlMetadata('Body map', '/components/body-map')
}

export default function BodyMapRoute() {
  return <BodyMapPage />
}
