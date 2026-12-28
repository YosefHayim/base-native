import copy from '@/copy/confidence-text.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ConfidenceTextPage } from '@/pages/confidence-text-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Confidence text',
    '/components/confidence-text',
    copy.description,
  )
}

export default function ConfidenceTextRoute() {
  return <ConfidenceTextPage />
}
