import copy from '@/copy/image-cropper.json'
import { ComponentPage } from '@/docs/component-page'
import { ImageCropperPreview } from '@/pages/image-cropper-preview'
import { ImageCropperShowcase } from '@/pages/image-cropper-showcase'

export function ImageCropperPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/image-cropper"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ImageCropperShowcase />}
      title={copy.title}
    >
      <ImageCropperPreview />
    </ComponentPage>
  )
}
