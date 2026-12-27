import { writeControlMetadata } from '@/docs/page-metadata'
import { PriceRangePage } from '@/pages/price-range-page'

export function generateMetadata() {
  return writeControlMetadata('Price range')
}

export default function PriceRangeRoute() {
  return <PriceRangePage />
}
