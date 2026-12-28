import copy from '@/copy/receipt-printer.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ReceiptPrinterPage } from '@/pages/receipt-printer-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Receipt printer',
    '/components/receipt-printer',
    copy.description,
  )
}

export default function ReceiptPrinterRoute() {
  return <ReceiptPrinterPage />
}
