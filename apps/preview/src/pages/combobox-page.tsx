import copy from '@/copy/combobox.json'
import { ComponentPage } from '@/docs/component-page'
import { comboboxPlayground } from '@/docs/playgrounds/combobox'
import { ComboboxPreview } from '@/pages/combobox-preview'
import { ComboboxShowcase } from '@/pages/combobox-showcase'

export function ComboboxPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={comboboxPlayground}
      previewPath="/preview/combobox"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ComboboxShowcase />}
      title={copy.title}
    >
      <ComboboxPreview />
    </ComponentPage>
  )
}
