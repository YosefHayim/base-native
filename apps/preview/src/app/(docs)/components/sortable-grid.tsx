import copy from '@/copy/sortable-grid.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { sortableGridPlayground } from '@/docs/playgrounds/sortable-grid'
import { SortableGridPreview } from '@/pages/sortable-grid-preview'
import { SortableGridShowcase } from '@/pages/sortable-grid-showcase'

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
      <SortableGridPreview />
    </ComponentPage>
  )
}
