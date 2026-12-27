import copy from '@/copy/data-table.json'
import { ComponentPage } from '@/docs/component-page'
import { DataTablePreview } from '@/pages/data-table-preview'
import { DataTableShowcase } from '@/pages/data-table-showcase'

export function DataTablePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/data-table"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DataTableShowcase />}
      title={copy.title}
    >
      <DataTablePreview />
    </ComponentPage>
  )
}
