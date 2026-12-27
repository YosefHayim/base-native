import { writeControlMetadata } from '@/docs/page-metadata'
import { SavedCardsPage } from '@/pages/saved-cards-page'

export function generateMetadata() {
  return writeControlMetadata('Saved cards')
}

export default function SavedCardsRoute() {
  return <SavedCardsPage />
}
