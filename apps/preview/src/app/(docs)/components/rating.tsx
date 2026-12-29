import copy from '@/copy/rating.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ratingPlayground } from '@/docs/playgrounds/rating'
import { RatingExamples } from '@/pages/rating-examples'
import { RatingShowcase } from '@/pages/rating-showcase'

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
