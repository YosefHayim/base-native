import copy from '@/copy/bill-splitter.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { BillSplitterPage } from '@/pages/bill-splitter-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Bill splitter',
    '/components/bill-splitter',
    copy.description,
  )
}

export default function BillSplitterRoute() {
  return <BillSplitterPage />
}
