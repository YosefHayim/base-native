import copy from '@/copy/cart-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { CartScreenPage } from '@/pages/cart-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Cart screen',
    '/components/cart-screen',
    copy.description,
  )
}

export default function CartScreenRoute() {
  return <CartScreenPage />
}
