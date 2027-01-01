// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ImageCropperExamples } from '@/components/media/image-cropper/examples'
import { imageCropperPlayground } from '@/components/media/image-cropper/playground'
import { ImageCropperShowcase } from '@/components/media/image-cropper/showcase'
import copy from '@/components/media/image-cropper/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
