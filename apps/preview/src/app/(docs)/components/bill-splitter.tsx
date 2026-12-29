import copy from '@/copy/bill-splitter.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { billSplitterPlayground } from '@/docs/playgrounds/bill-splitter'
import { BillSplitterExamples } from '@/pages/bill-splitter-examples'
import { BillSplitterShowcase } from '@/pages/bill-splitter-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/bill-splitter',
    copy.description,
  )
}

export default function BillSplitterPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={billSplitterPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<BillSplitterShowcase />}
      title={copy.title}
    >
      <BillSplitterExamples />
    </ComponentPage>
  )
}
