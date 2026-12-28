import copy from '@/copy/price-range.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { PriceRangePage } from '@/pages/price-range-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Price range',
    '/components/price-range',
    copy.description,
  )
}

export default function PriceRangeRoute() {
  return <PriceRangePage />
}
