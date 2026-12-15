import copy from '@/copy/wheel-picker.json'
import { ComponentPage } from '@/docs/component-page'
import { WheelPickerPreview } from '@/pages/wheel-picker-preview'

export function WheelPickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/wheel-picker"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <WheelPickerPreview />
    </ComponentPage>
  )
}
