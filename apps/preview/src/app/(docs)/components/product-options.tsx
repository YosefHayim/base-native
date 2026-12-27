import { writeControlMetadata } from '@/docs/page-metadata'
import { ProductOptionsPage } from '@/pages/product-options-page'

export function generateMetadata() {
  return writeControlMetadata('Product options', '/components/product-options')
}

export default function ProductOptionsRoute() {
  return <ProductOptionsPage />
}
