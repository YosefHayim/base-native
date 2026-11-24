import copy from '@/copy/informational-01.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { InformationalPreview } from '@/pages/informational-01-preview'

export function InformationalPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/informational-01"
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
      <InformationalPreview />
    </ComponentPage>
  )
}
