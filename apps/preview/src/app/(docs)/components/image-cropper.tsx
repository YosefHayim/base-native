import copy from '@/copy/image-cropper.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { imageCropperPlayground } from '@/docs/playgrounds/image-cropper'
import { ImageCropperPreview } from '@/pages/image-cropper-preview'
import { ImageCropperShowcase } from '@/pages/image-cropper-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/image-cropper',
    copy.description,
  )
}

export default function ImageCropperPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={imageCropperPlayground}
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
