// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TableExamples } from '@/components/lists-and-tables/table/examples'
import { tablePlayground } from '@/components/lists-and-tables/table/playground'
import { TableShowcase } from '@/components/lists-and-tables/table/showcase'
import copy from '@/components/lists-and-tables/table/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
