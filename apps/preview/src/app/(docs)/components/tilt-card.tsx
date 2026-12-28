import { writeControlMetadata } from '@/docs/page-metadata'
import { TiltCardPage } from '@/pages/tilt-card-page'

export function generateMetadata() {
  return writeControlMetadata('Tilt card', '/components/tilt-card')
}

export default function TiltCardRoute() {
  return <TiltCardPage />
}
