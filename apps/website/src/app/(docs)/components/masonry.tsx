// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { MasonryExamples } from '@/components/layout/masonry/examples'
import { masonryPlayground } from '@/components/layout/masonry/playground'
import { MasonryShowcase } from '@/components/layout/masonry/showcase'
import copy from '@/components/layout/masonry/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
