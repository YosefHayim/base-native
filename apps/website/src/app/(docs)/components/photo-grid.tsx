// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { PhotoGridExamples } from '@/components/media/photo-grid/examples'
import { photoGridPlayground } from '@/components/media/photo-grid/playground'
import { PhotoGridShowcase } from '@/components/media/photo-grid/showcase'
import copy from '@/components/media/photo-grid/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/photo-grid',
    copy.description,
  )
}

export default function PhotoGridPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={photoGridPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PhotoGridShowcase />}
      title={copy.title}
    >
      <PhotoGridExamples />
    </ComponentPage>
  )
}
