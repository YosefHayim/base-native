// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/table.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { tablePlayground } from '@/docs/playgrounds/lists-and-tables/table'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TableExamples } from '@/examples/lists-and-tables/table-examples'
import { TableShowcase } from '@/examples/lists-and-tables/table-showcase'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/table', copy.description)
}

export default function TablePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={tablePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TableShowcase />}
      title={copy.title}
    >
      <TableExamples />
    </ComponentPage>
  )
}
