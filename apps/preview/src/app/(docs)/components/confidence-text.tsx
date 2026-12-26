import { writeControlMetadata } from '@/docs/page-metadata'
import { ConfidenceTextPage } from '@/pages/confidence-text-page'

export function generateMetadata() {
  return writeControlMetadata('Confidence text')
}

export default function ConfidenceTextRoute() {
  return <ConfidenceTextPage />
}
