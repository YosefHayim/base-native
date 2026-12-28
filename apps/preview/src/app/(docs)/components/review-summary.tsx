import copy from '@/copy/review-summary.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ReviewSummaryPage } from '@/pages/review-summary-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Review summary',
    '/components/review-summary',
    copy.description,
  )
}

export default function ReviewSummaryRoute() {
  return <ReviewSummaryPage />
}
