import copy from '@/copy/color-picker.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { ColorPickerPreview } from '@/pages/color-picker-preview'

export function ColorPickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/color-picker"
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
      <ColorPickerPreview />
    </ComponentPage>
  )
}
