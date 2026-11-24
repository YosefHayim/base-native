import copy from '@/copy/direction.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { DirectionPreview } from '@/pages/direction-preview'

export function DirectionPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/direction"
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
      <DirectionPreview />
    </ComponentPage>
  )
}
