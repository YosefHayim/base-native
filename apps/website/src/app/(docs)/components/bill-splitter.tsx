// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { BillSplitterExamples } from '@/components/shop/bill-splitter/examples'
import { billSplitterPlayground } from '@/components/shop/bill-splitter/playground'
import { BillSplitterShowcase } from '@/components/shop/bill-splitter/showcase'
import copy from '@/components/shop/bill-splitter/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
