// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { DevelopingPhotoExamples } from '@/components/play/developing-photo/examples'
import { developingPhotoPlayground } from '@/components/play/developing-photo/playground'
import { DevelopingPhotoShowcase } from '@/components/play/developing-photo/showcase'
import copy from '@/components/play/developing-photo/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
