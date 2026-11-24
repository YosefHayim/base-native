import copy from '@/copy/gradient-picker.json'
import { ComponentPage } from '@/docs/component-page'
import { GradientPickerPreview } from '@/pages/gradient-picker-preview'

export function GradientPickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/gradient-picker"
      title={copy.title}
    >
      <GradientPickerPreview />
    </ComponentPage>
  )
}
