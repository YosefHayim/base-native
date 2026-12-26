import copy from '@/copy/radio-group.json'
import { ComponentPage } from '@/docs/component-page'
import { RadioGroupPreview } from '@/pages/radio-group-preview'
import { RadioGroupShowcase } from '@/pages/radio-group-showcase'

export function RadioGroupPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/radio-group"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<RadioGroupShowcase />}
      title={copy.title}
    >
      <RadioGroupPreview />
    </ComponentPage>
  )
}
