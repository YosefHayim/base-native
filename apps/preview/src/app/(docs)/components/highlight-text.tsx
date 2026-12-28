import copy from '@/copy/highlight-text.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { HighlightTextPage } from '@/pages/highlight-text-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Highlight text',
    '/components/highlight-text',
    copy.description,
  )
}

export default function HighlightTextRoute() {
  return <HighlightTextPage />
}
