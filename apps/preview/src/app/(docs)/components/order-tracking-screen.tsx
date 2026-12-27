import { writeControlMetadata } from '@/docs/page-metadata'
import { OrderTrackingScreenPage } from '@/pages/order-tracking-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Order tracking screen',
    '/components/order-tracking-screen',
  )
}

export default function OrderTrackingScreenRoute() {
  return <OrderTrackingScreenPage />
}
