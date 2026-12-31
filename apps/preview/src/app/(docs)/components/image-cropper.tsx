// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/image-cropper.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { imageCropperPlayground } from '@/docs/playgrounds/media/image-cropper'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ImageCropperExamples } from '@/examples/media/image-cropper-examples'
import { ImageCropperShowcase } from '@/examples/media/image-cropper-showcase'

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
      <ImageCropperExamples />
    </ComponentPage>
  )
}
