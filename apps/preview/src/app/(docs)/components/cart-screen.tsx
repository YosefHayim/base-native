import { writeControlMetadata } from '@/docs/page-metadata'
import { CartScreenPage } from '@/pages/cart-screen-page'

export function generateMetadata() {
  return writeControlMetadata('Cart screen', '/components/cart-screen')
}

export default function CartScreenRoute() {
  return <CartScreenPage />
}
