import copy from '@/copy/saved-cards.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { SavedCardsPage } from '@/pages/saved-cards-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Saved cards',
    '/components/saved-cards',
    copy.description,
  )
}

export default function SavedCardsRoute() {
  return <SavedCardsPage />
}
