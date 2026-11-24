import copy from '@/copy/separator.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { SeparatorPreview } from '@/pages/separator-preview'

export function SeparatorPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/separator"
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
      <SeparatorPreview />
    </ComponentPage>
  )
}
