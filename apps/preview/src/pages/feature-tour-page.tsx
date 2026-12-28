import copy from '@/copy/feature-tour.json'
import { ComponentPage } from '@/docs/component-page'
import { FeatureTourPreview } from '@/pages/feature-tour-preview'
import { FeatureTourShowcase } from '@/pages/feature-tour-showcase'

export function FeatureTourPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      previewPath="/preview/feature-tour"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FeatureTourShowcase />}
      title={copy.title}
    >
      <FeatureTourPreview />
    </ComponentPage>
  )
}
