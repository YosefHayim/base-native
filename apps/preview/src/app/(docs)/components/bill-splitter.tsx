// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/bill-splitter.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { billSplitterPlayground } from '@/docs/playgrounds/shop/bill-splitter'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { BillSplitterExamples } from '@/examples/shop/bill-splitter-examples'
import { BillSplitterShowcase } from '@/examples/shop/bill-splitter-showcase'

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
