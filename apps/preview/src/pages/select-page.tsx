import copy from '@/copy/select.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { SelectSamples } from '@/pages/select-preview'

export function SelectPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/select"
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
      <SelectSamples />
    </ComponentPage>
  )
}
