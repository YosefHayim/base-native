import { writeControlMetadata } from '@/docs/page-metadata'
import { RotatingWordsPage } from '@/pages/rotating-words-page'

export function generateMetadata() {
  return writeControlMetadata('Rotating words', '/components/rotating-words')
}

export default function RotatingWordsRoute() {
  return <RotatingWordsPage />
}
