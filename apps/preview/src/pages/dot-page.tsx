import copy from '@/copy/dot.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { DotPreview } from '@/pages/dot-preview'

export function DotPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/dot"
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
      <DotPreview />
    </ComponentPage>
  )
}
