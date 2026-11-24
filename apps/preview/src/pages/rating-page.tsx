import copy from '@/copy/rating.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { RatingPreview } from '@/pages/rating-preview'

export function RatingPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/rating"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <RatingPreview />
    </ComponentPage>
  )
}
