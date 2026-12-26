import copy from '@/copy/rating.json'
import { ComponentPage } from '@/docs/component-page'
import { RatingPreview } from '@/pages/rating-preview'
import { RatingShowcase } from '@/pages/rating-showcase'

export function RatingPage() {
  return (
    <ComponentPage
      description={copy.description}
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
