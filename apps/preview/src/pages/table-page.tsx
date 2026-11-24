import copy from '@/copy/table.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { TablePreview } from '@/pages/table-preview'

export function TablePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/table"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <TablePreview />
    </ComponentPage>
  )
}
