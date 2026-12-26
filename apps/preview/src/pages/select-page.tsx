import copy from '@/copy/select.json'
import { ComponentPage } from '@/docs/component-page'
import { SelectSamples } from '@/pages/select-preview'
import { SelectShowcase } from '@/pages/select-showcase'

export function SelectPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/select"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SelectShowcase />}
      title={copy.title}
    >
      <SelectSamples />
    </ComponentPage>
  )
}
