import copy from '@/copy/body-map.json'
import { ComponentPage } from '@/docs/component-page'
import { BodyMapPreview } from '@/pages/body-map-preview'
import { BodyMapShowcase } from '@/pages/body-map-showcase'

export function BodyMapPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      previewPath="/preview/body-map"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<BodyMapShowcase />}
      title={copy.title}
    >
      <BodyMapPreview />
    </ComponentPage>
  )
}
