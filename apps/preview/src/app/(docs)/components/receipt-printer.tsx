// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/receipt-printer.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { receiptPrinterPlayground } from '@/docs/playgrounds/play/receipt-printer'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ReceiptPrinterExamples } from '@/examples/play/receipt-printer-examples'
import { ReceiptPrinterShowcase } from '@/examples/play/receipt-printer-showcase'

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
