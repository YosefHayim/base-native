import copy from '@/copy/informational-01.json'
import { ComponentPage } from '@/docs/component-page'
import { InformationalPreview } from '@/pages/informational-01-preview'

export function InformationalPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/informational-01"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <InformationalPreview />
    </ComponentPage>
  )
}
