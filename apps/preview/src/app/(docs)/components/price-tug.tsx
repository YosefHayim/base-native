import copy from '@/copy/price-tug.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { PriceTugPage } from '@/pages/price-tug-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Price tug',
    '/components/price-tug',
    copy.description,
  )
}

export default function PriceTugRoute() {
  return <PriceTugPage />
}
