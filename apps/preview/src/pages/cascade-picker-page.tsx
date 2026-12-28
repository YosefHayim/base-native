import copy from '@/copy/cascade-picker.json'
import { ComponentPage } from '@/docs/component-page'
import { cascadePickerPlayground } from '@/docs/playgrounds/cascade-picker'
import { CascadePickerPreview } from '@/pages/cascade-picker-preview'
import { CascadePickerShowcase } from '@/pages/cascade-picker-showcase'

export function CascadePickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={cascadePickerPlayground}
      previewPath="/preview/cascade-picker"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CascadePickerShowcase />}
      title={copy.title}
    >
      <CascadePickerPreview />
    </ComponentPage>
  )
}
