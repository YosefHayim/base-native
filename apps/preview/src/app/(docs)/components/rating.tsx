// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/rating.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { ratingPlayground } from '@/docs/playgrounds/choices/rating'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { RatingExamples } from '@/examples/choices/rating-examples'
import { RatingShowcase } from '@/examples/choices/rating-showcase'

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
