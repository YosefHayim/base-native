// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SortableGridExamples } from '@/components/layout/sortable-grid/examples'
import { sortableGridPlayground } from '@/components/layout/sortable-grid/playground'
import { SortableGridShowcase } from '@/components/layout/sortable-grid/showcase'
import copy from '@/components/layout/sortable-grid/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/sortable-grid',
    copy.description,
  )
}

export default function SortableGridPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={sortableGridPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SortableGridShowcase />}
      title={copy.title}
    >
      <SortableGridExamples />
    </ComponentPage>
  )
}
