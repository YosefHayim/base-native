import { writeControlMetadata } from '@/docs/page-metadata'
import { BillSplitterPage } from '@/pages/bill-splitter-page'

export function generateMetadata() {
  return writeControlMetadata('Bill splitter')
}

export default function BillSplitterRoute() {
  return <BillSplitterPage />
}
