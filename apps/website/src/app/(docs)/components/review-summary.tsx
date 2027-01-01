// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ReviewSummaryExamples } from '@/components/shop/review-summary/examples'
import { reviewSummaryPlayground } from '@/components/shop/review-summary/playground'
import { ReviewSummaryShowcase } from '@/components/shop/review-summary/showcase'
import copy from '@/components/shop/review-summary/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
