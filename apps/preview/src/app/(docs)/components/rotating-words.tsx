import copy from '@/copy/rotating-words.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { RotatingWordsPage } from '@/pages/rotating-words-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Rotating words',
    '/components/rotating-words',
    copy.description,
  )
}

export default function RotatingWordsRoute() {
  return <RotatingWordsPage />
}
