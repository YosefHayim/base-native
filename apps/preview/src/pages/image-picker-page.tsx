import copy from '@/copy/image-picker.json'
import { ComponentPage } from '@/docs/component-page'
import { ImagePickerPreview } from '@/pages/image-picker-preview'

export function ImagePickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/image-picker"
      title={copy.title}
    >
      <ImagePickerPreview />
    </ComponentPage>
  )
}
