import copy from '@/copy/gradient-picker.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { GradientPickerPreview } from '@/pages/gradient-picker-preview'

export function GradientPickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/gradient-picker"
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
      <GradientPickerPreview />
    </ComponentPage>
  )
}
