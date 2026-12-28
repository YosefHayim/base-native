import copy from '@/copy/rating.json'
import { ComponentPage } from '@/docs/component-page'
import { ratingPlayground } from '@/docs/playgrounds/rating'
import { RatingPreview } from '@/pages/rating-preview'
import { RatingShowcase } from '@/pages/rating-showcase'

export function RatingPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={ratingPlayground}
      previewPath="/preview/rating"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<RatingShowcase />}
      title={copy.title}
    >
      <RatingPreview />
    </ComponentPage>
  )
}
