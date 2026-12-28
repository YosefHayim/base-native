import { writeControlMetadata } from '@/docs/page-metadata'
import { MorphButtonPage } from '@/pages/morph-button-page'

export function generateMetadata() {
  return writeControlMetadata('Morph button', '/components/morph-button')
}

export default function MorphButtonRoute() {
  return <MorphButtonPage />
}
