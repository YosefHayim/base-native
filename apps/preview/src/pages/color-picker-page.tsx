import copy from '@/copy/color-picker.json'
import { ComponentPage } from '@/docs/component-page'
import { colorPickerPlayground } from '@/docs/playgrounds/color-picker'
import { ColorPickerPreview } from '@/pages/color-picker-preview'
import { ColorPickerShowcase } from '@/pages/color-picker-showcase'

export function ColorPickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={colorPickerPlayground}
      previewPath="/preview/color-picker"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ColorPickerShowcase />}
      title={copy.title}
    >
      <ColorPickerPreview />
    </ComponentPage>
  )
}
