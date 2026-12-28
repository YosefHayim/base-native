import { writeControlMetadata } from '@/docs/page-metadata'
import { FlashcardsPage } from '@/pages/flashcards-page'

export function generateMetadata() {
  return writeControlMetadata('Flashcards', '/components/flashcards')
}

export default function FlashcardsRoute() {
  return <FlashcardsPage />
}
