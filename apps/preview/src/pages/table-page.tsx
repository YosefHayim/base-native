import copy from '@/copy/table.json'
import { ComponentPage } from '@/docs/component-page'
import { TablePreview } from '@/pages/table-preview'
import { TableShowcase } from '@/pages/table-showcase'

export function TablePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/table"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TableShowcase />}
      title={copy.title}
    >
      <TablePreview />
    </ComponentPage>
  )
}
