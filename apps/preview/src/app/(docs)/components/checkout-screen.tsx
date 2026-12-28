import copy from '@/copy/checkout-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { CheckoutScreenPage } from '@/pages/checkout-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Checkout screen',
    '/components/checkout-screen',
    copy.description,
  )
}

export default function CheckoutScreenRoute() {
  return <CheckoutScreenPage />
}
