import { writeControlMetadata } from '@/docs/page-metadata'
import { BackgroundPatternPage } from '@/pages/background-pattern-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Background pattern',
    '/components/background-pattern',
  )
}

export default function BackgroundPatternRoute() {
  return <BackgroundPatternPage />
}
