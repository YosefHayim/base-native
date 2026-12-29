import copy from '@/copy/frozen-card.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { FrozenCardPage } from '@/pages/frozen-card-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Frozen card',
    '/components/frozen-card',
    copy.description,
  )
}

export default function FrozenCardRoute() {
  return <FrozenCardPage />
}
