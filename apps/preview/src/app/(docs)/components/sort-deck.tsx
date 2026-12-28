import copy from '@/copy/sort-deck.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { SortDeckPage } from '@/pages/sort-deck-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Sort deck',
    '/components/sort-deck',
    copy.description,
  )
}

export default function SortDeckRoute() {
  return <SortDeckPage />
}
