import { writeControlMetadata } from '@/docs/page-metadata'
import { OrderSummaryPage } from '@/pages/order-summary-page'

export function generateMetadata() {
  return writeControlMetadata('Order summary', '/components/order-summary')
}

export default function OrderSummaryRoute() {
  return <OrderSummaryPage />
}
