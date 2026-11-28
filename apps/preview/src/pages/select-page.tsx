import copy from '@/copy/select.json'
import { ComponentPage } from '@/docs/component-page'
import { SelectSamples } from '@/pages/select-preview'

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
      title={copy.title}
    >
      <SelectSamples />
    </ComponentPage>
  )
}
