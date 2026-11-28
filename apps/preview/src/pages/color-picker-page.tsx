import copy from '@/copy/color-picker.json'
import { ComponentPage } from '@/docs/component-page'
import { ColorPickerPreview } from '@/pages/color-picker-preview'

export function ColorPickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/color-picker"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <ColorPickerPreview />
    </ComponentPage>
  )
}
