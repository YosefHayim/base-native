import copy from '@/copy/compass-field.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { CompassFieldPage } from '@/pages/compass-field-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Compass field',
    '/components/compass-field',
    copy.description,
  )
}

export default function CompassFieldRoute() {
  return <CompassFieldPage />
}
