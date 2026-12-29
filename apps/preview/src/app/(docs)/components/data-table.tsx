import copy from '@/copy/data-table.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { dataTablePlayground } from '@/docs/playgrounds/data-table'
import { DataTableExamples } from '@/pages/data-table-examples'
import { DataTableShowcase } from '@/pages/data-table-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/data-table',
    copy.description,
  )
}

export default function DataTablePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={dataTablePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DataTableShowcase />}
      title={copy.title}
    >
      <DataTableExamples />
    </ComponentPage>
  )
}
