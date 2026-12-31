// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/developing-photo.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { developingPhotoPlayground } from '@/docs/playgrounds/play/developing-photo'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { DevelopingPhotoExamples } from '@/examples/play/developing-photo-examples'
import { DevelopingPhotoShowcase } from '@/examples/play/developing-photo-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/developing-photo',
    copy.description,
  )
}

export default function DevelopingPhotoPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={developingPhotoPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DevelopingPhotoShowcase />}
      title={copy.title}
    >
      <DevelopingPhotoExamples />
    </ComponentPage>
  )
}
