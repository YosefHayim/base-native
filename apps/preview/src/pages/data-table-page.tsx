import copy from '@/copy/data-table.json'
import { ComponentPage } from '@/docs/component-page'
import { dataTablePlayground } from '@/docs/playgrounds/data-table'
import { DataTablePreview } from '@/pages/data-table-preview'
import { DataTableShowcase } from '@/pages/data-table-showcase'

export function DataTablePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={dataTablePlayground}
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
