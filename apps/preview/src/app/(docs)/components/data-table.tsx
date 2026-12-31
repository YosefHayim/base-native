// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/data-table.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { dataTablePlayground } from '@/docs/playgrounds/lists-and-tables/data-table'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { DataTableExamples } from '@/examples/lists-and-tables/data-table-examples'
import { DataTableShowcase } from '@/examples/lists-and-tables/data-table-showcase'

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
