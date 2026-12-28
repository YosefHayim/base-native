import copy from '@/copy/review-summary.json'
import { ComponentPage } from '@/docs/component-page'
import { reviewSummaryPlayground } from '@/docs/playgrounds/review-summary'
import { ReviewSummaryPreview } from '@/pages/review-summary-preview'
import { ReviewSummaryShowcase } from '@/pages/review-summary-showcase'

export function ReviewSummaryPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={reviewSummaryPlayground}
      previewPath="/preview/review-summary"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ReviewSummaryShowcase />}
      title={copy.title}
    >
      <ReviewSummaryPreview />
    </ComponentPage>
  )
}
