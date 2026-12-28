import copy from '@/copy/bill-splitter.json'
import { ComponentPage } from '@/docs/component-page'
import { billSplitterPlayground } from '@/docs/playgrounds/bill-splitter'
import { BillSplitterPreview } from '@/pages/bill-splitter-preview'
import { BillSplitterShowcase } from '@/pages/bill-splitter-showcase'

export function BillSplitterPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={billSplitterPlayground}
      previewPath="/preview/bill-splitter"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<BillSplitterShowcase />}
      title={copy.title}
    >
      <BillSplitterPreview />
    </ComponentPage>
  )
}
