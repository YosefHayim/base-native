import { writeControlMetadata } from '@/docs/page-metadata'
import { ReviewSummaryPage } from '@/pages/review-summary-page'

export function generateMetadata() {
  return writeControlMetadata('Review summary', '/components/review-summary')
}

export default function ReviewSummaryRoute() {
  return <ReviewSummaryPage />
}
