// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ImagePickerExamples } from '@/components/media/image-picker/examples'
import { imagePickerPlayground } from '@/components/media/image-picker/playground'
import { ImagePickerShowcase } from '@/components/media/image-picker/showcase'
import copy from '@/components/media/image-picker/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/image-picker',
    copy.description,
  )
}

export default function ImagePickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={imagePickerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ImagePickerShowcase />}
      title={copy.title}
    >
      <ImagePickerExamples />
    </ComponentPage>
  )
}
