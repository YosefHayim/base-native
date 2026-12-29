import copy from '@/copy/table.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { tablePlayground } from '@/docs/playgrounds/table'
import { TableExamples } from '@/pages/table-examples'
import { TableShowcase } from '@/pages/table-showcase'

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
