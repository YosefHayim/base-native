// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/image-picker.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { imagePickerPlayground } from '@/docs/playgrounds/media/image-picker'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ImagePickerExamples } from '@/examples/media/image-picker-examples'
import { ImagePickerShowcase } from '@/examples/media/image-picker-showcase'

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
