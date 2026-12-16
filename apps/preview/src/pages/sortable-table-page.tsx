import copy from '@/copy/sortable-table.json'
import { ComponentPage } from '@/docs/component-page'
import { SortableTablePreview } from '@/pages/sortable-table-preview'

export function SortableTablePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/sortable-table"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <SortableTablePreview />
    </ComponentPage>
  )
}
