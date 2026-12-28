import copy from '@/copy/order-summary.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { OrderSummaryPage } from '@/pages/order-summary-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Order summary',
    '/components/order-summary',
    copy.description,
  )
}

export default function OrderSummaryRoute() {
  return <OrderSummaryPage />
}
