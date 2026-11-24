import copy from '@/copy/radio-group.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { RadioGroupPreview } from '@/pages/radio-group-preview'

export function RadioGroupPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/radio-group"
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
      <RadioGroupPreview />
    </ComponentPage>
  )
}
