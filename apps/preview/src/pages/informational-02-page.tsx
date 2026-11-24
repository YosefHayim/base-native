import copy from '@/copy/informational-02.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { InformationalPreview } from '@/pages/informational-02-preview'

export function InformationalPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/informational-02"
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
