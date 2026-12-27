import { writeControlMetadata } from '@/docs/page-metadata'
import { HighlightTextPage } from '@/pages/highlight-text-page'

export function generateMetadata() {
  return writeControlMetadata('Highlight text', '/components/highlight-text')
}

export default function HighlightTextRoute() {
  return <HighlightTextPage />
}
