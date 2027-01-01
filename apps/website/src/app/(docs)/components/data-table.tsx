// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { DataTableExamples } from '@/components/lists-and-tables/data-table/examples'
import { dataTablePlayground } from '@/components/lists-and-tables/data-table/playground'
import { DataTableShowcase } from '@/components/lists-and-tables/data-table/showcase'
import copy from '@/components/lists-and-tables/data-table/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
