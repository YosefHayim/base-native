import { writeControlMetadata } from '@/docs/page-metadata'
import { FlipCardPage } from '@/pages/flip-card-page'

export function generateMetadata() {
  return writeControlMetadata('Flip card', '/components/flip-card')
}

export default function FlipCardRoute() {
  return <FlipCardPage />
}
