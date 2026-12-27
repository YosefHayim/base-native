import { writeControlMetadata } from '@/docs/page-metadata'
import { CompassFieldPage } from '@/pages/compass-field-page'

export function generateMetadata() {
  return writeControlMetadata('Compass field')
}

export default function CompassFieldRoute() {
  return <CompassFieldPage />
}
