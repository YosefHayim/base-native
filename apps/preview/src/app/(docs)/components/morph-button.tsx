import copy from '@/copy/morph-button.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { MorphButtonPage } from '@/pages/morph-button-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Morph button',
    '/components/morph-button',
    copy.description,
  )
}

export default function MorphButtonRoute() {
  return <MorphButtonPage />
}
