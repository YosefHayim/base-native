import copy from '@/copy/review-summary.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { reviewSummaryPlayground } from '@/docs/playgrounds/review-summary'
import { ReviewSummaryExamples } from '@/pages/review-summary-examples'
import { ReviewSummaryShowcase } from '@/pages/review-summary-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/review-summary',
    copy.description,
  )
}

export default function ReviewSummaryPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={reviewSummaryPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ReviewSummaryShowcase />}
      title={copy.title}
    >
      <ReviewSummaryExamples />
    </ComponentPage>
  )
}
