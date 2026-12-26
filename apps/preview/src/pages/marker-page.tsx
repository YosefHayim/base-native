import copy from '@/copy/marker.json'
import { ComponentPage } from '@/docs/component-page'
import { MarkerPreview } from '@/pages/marker-preview'
import { MarkerShowcase } from '@/pages/marker-showcase'

export function MarkerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marker"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MarkerShowcase />}
      title={copy.title}
    >
      <MarkerPreview />
    </ComponentPage>
  )
}
