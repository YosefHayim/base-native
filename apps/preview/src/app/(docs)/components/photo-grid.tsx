import copy from '@/copy/photo-grid.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { photoGridPlayground } from '@/docs/playgrounds/photo-grid'
import { PhotoGridExamples } from '@/pages/photo-grid-examples'
import { PhotoGridShowcase } from '@/pages/photo-grid-showcase'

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
