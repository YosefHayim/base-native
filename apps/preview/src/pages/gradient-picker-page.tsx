import copy from '@/copy/gradient-picker.json'
import { ComponentPage } from '@/docs/component-page'
import { gradientPickerPlayground } from '@/docs/playgrounds/gradient-picker'
import { GradientPickerPreview } from '@/pages/gradient-picker-preview'
import { GradientPickerShowcase } from '@/pages/gradient-picker-showcase'

export function GradientPickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={gradientPickerPlayground}
      previewPath="/preview/gradient-picker"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<GradientPickerShowcase />}
      title={copy.title}
    >
      <GradientPickerPreview />
    </ComponentPage>
  )
}
