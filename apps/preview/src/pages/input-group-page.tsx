import copy from '@/copy/input-group.json'
import { ComponentPage } from '@/docs/component-page'
import { InputGroupPreview } from '@/pages/input-group-preview'
import { InputGroupShowcase } from '@/pages/input-group-showcase'

export function InputGroupPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/input-group"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<InputGroupShowcase />}
      title={copy.title}
    >
      <InputGroupPreview />
    </ComponentPage>
  )
}
