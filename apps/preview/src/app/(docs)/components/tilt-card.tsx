import copy from '@/copy/tilt-card.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { TiltCardPage } from '@/pages/tilt-card-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Tilt card',
    '/components/tilt-card',
    copy.description,
  )
}

export default function TiltCardRoute() {
  return <TiltCardPage />
}
