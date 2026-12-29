import copy from '@/copy/developing-photo.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { developingPhotoPlayground } from '@/docs/playgrounds/developing-photo'
import { DevelopingPhotoExamples } from '@/pages/developing-photo-examples'
import { DevelopingPhotoShowcase } from '@/pages/developing-photo-showcase'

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
