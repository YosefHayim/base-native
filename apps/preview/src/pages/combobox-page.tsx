import copy from '@/copy/combobox.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { ComboboxPreview } from '@/pages/combobox-preview'

export function ComboboxPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/combobox"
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
      <ComboboxPreview />
    </ComponentPage>
  )
}
