// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/review-summary.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { reviewSummaryPlayground } from '@/docs/playgrounds/shop/review-summary'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ReviewSummaryExamples } from '@/examples/shop/review-summary-examples'
import { ReviewSummaryShowcase } from '@/examples/shop/review-summary-showcase'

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
