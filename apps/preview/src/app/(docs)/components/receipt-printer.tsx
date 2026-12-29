import copy from '@/copy/receipt-printer.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { receiptPrinterPlayground } from '@/docs/playgrounds/receipt-printer'
import { ReceiptPrinterExamples } from '@/pages/receipt-printer-examples'
import { ReceiptPrinterShowcase } from '@/pages/receipt-printer-showcase'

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
