import { writeControlMetadata } from '@/docs/page-metadata'
import { PriceTugPage } from '@/pages/price-tug-page'

export function generateMetadata() {
  return writeControlMetadata('Price tug')
}

export default function PriceTugRoute() {
  return <PriceTugPage />
}
