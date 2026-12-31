// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/photo-grid.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { photoGridPlayground } from '@/docs/playgrounds/media/photo-grid'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { PhotoGridExamples } from '@/examples/media/photo-grid-examples'
import { PhotoGridShowcase } from '@/examples/media/photo-grid-showcase'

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
