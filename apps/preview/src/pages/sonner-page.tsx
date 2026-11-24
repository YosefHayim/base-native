import copy from '@/copy/sonner.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { SonnerPreview } from '@/pages/sonner-preview'

export function SonnerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/sonner"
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
      <SonnerPreview />
    </ComponentPage>
  )
}
