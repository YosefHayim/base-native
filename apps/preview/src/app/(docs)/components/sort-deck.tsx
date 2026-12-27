import { writeControlMetadata } from '@/docs/page-metadata'
import { SortDeckPage } from '@/pages/sort-deck-page'

export function generateMetadata() {
  return writeControlMetadata('Sort deck', '/components/sort-deck')
}

export default function SortDeckRoute() {
  return <SortDeckPage />
}
