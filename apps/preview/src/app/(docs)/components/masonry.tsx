// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/masonry.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { masonryPlayground } from '@/docs/playgrounds/layout/masonry'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MasonryExamples } from '@/examples/layout/masonry-examples'
import { MasonryShowcase } from '@/examples/layout/masonry-showcase'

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
