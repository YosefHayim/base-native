import copy from '@/copy/wheel-picker.json'
import { ComponentPage } from '@/docs/component-page'
import { WheelPickerPreview } from '@/pages/wheel-picker-preview'
import { WheelPickerShowcase } from '@/pages/wheel-picker-showcase'

export function WheelPickerPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      previewPath="/preview/wheel-picker"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<WheelPickerShowcase />}
      title={copy.title}
    >
      <WheelPickerPreview />
    </ComponentPage>
  )
}
