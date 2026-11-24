import copy from '@/copy/input-group.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { InputGroupPreview } from '@/pages/input-group-preview'

export function InputGroupPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/input-group"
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
      <InputGroupPreview />
    </ComponentPage>
  )
}
