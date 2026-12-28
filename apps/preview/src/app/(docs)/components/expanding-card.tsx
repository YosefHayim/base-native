import copy from '@/copy/expanding-card.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ExpandingCardPage } from '@/pages/expanding-card-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Expanding card',
    '/components/expanding-card',
    copy.description,
  )
}

export default function ExpandingCardRoute() {
  return <ExpandingCardPage />
}
