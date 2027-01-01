// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ReceiptPrinterExamples } from '@/components/play/receipt-printer/examples'
import { receiptPrinterPlayground } from '@/components/play/receipt-printer/playground'
import { ReceiptPrinterShowcase } from '@/components/play/receipt-printer/showcase'
import copy from '@/components/play/receipt-printer/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/receipt-printer',
    copy.description,
  )
}

export default function ReceiptPrinterPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={receiptPrinterPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ReceiptPrinterShowcase />}
      title={copy.title}
    >
      <ReceiptPrinterExamples />
    </ComponentPage>
  )
}
