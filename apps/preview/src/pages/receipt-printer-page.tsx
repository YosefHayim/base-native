import copy from '@/copy/receipt-printer.json'
import { ComponentPage } from '@/docs/component-page'
import { ReceiptPrinterPreview } from '@/pages/receipt-printer-preview'
import { ReceiptPrinterShowcase } from '@/pages/receipt-printer-showcase'

export function ReceiptPrinterPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/receipt-printer"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ReceiptPrinterShowcase />}
      title={copy.title}
    >
      <ReceiptPrinterPreview />
    </ComponentPage>
  )
}
