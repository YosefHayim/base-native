import { writeControlMetadata } from '@/docs/page-metadata'
import { ReceiptPrinterPage } from '@/pages/receipt-printer-page'

export function generateMetadata() {
  return writeControlMetadata('Receipt printer', '/components/receipt-printer')
}

export default function ReceiptPrinterRoute() {
  return <ReceiptPrinterPage />
}
