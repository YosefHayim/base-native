import copy from '@/copy/marker.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { MarkerPreview } from '@/pages/marker-preview'

export function MarkerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marker"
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
      <MarkerPreview />
    </ComponentPage>
  )
}
