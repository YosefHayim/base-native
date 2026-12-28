import copy from '@/copy/image-picker.json'
import { ComponentPage } from '@/docs/component-page'
import { imagePickerPlayground } from '@/docs/playgrounds/image-picker'
import { ImagePickerPreview } from '@/pages/image-picker-preview'
import { ImagePickerShowcase } from '@/pages/image-picker-showcase'

export function ImagePickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={imagePickerPlayground}
      previewPath="/preview/image-picker"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ImagePickerShowcase />}
      title={copy.title}
    >
      <ImagePickerPreview />
    </ComponentPage>
  )
}
