import copy from '@/copy/journey-line.json'
import { ComponentPage } from '@/docs/component-page'
import { JourneyLinePreview } from '@/pages/journey-line-preview'
import { JourneyLineShowcase } from '@/pages/journey-line-showcase'

export function JourneyLinePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/journey-line"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<JourneyLineShowcase />}
      title={copy.title}
    >
      <JourneyLinePreview />
    </ComponentPage>
  )
}
