// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { RatingExamples } from '@/components/choices/rating/examples'
import { ratingPlayground } from '@/components/choices/rating/playground'
import { RatingShowcase } from '@/components/choices/rating/showcase'
import copy from '@/components/choices/rating/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/rating',
    copy.description,
  )
}

export default function RatingPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={ratingPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<RatingShowcase />}
      title={copy.title}
    >
      <RatingExamples />
    </ComponentPage>
  )
}
