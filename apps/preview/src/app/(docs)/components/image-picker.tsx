import copy from '@/copy/image-picker.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { imagePickerPlayground } from '@/docs/playgrounds/image-picker'
import { ImagePickerExamples } from '@/pages/image-picker-examples'
import { ImagePickerShowcase } from '@/pages/image-picker-showcase'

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
