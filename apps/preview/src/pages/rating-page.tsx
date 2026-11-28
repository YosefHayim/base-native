import copy from '@/copy/rating.json'
import { ComponentPage } from '@/docs/component-page'
import { RatingPreview } from '@/pages/rating-preview'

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
      title={copy.title}
    >
      <RatingPreview />
    </ComponentPage>
  )
}
