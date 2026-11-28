import copy from '@/copy/combobox.json'
import { ComponentPage } from '@/docs/component-page'
import { ComboboxPreview } from '@/pages/combobox-preview'

export function ComboboxPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/combobox"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <ComboboxPreview />
    </ComponentPage>
  )
}
