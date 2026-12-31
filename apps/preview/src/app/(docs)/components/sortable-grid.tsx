// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/sortable-grid.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { sortableGridPlayground } from '@/docs/playgrounds/layout/sortable-grid'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SortableGridExamples } from '@/examples/layout/sortable-grid-examples'
import { SortableGridShowcase } from '@/examples/layout/sortable-grid-showcase'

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
