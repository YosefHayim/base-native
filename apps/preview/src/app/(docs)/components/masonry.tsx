import copy from '@/copy/masonry.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { masonryPlayground } from '@/docs/playgrounds/masonry'
import { MasonryExamples } from '@/pages/masonry-examples'
import { MasonryShowcase } from '@/pages/masonry-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/masonry',
    copy.description,
  )
}

export default function MasonryPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={masonryPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MasonryShowcase />}
      title={copy.title}
    >
      <MasonryExamples />
    </ComponentPage>
  )
}
