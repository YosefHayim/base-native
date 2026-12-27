import { writeControlMetadata } from '@/docs/page-metadata'
import { ItemPage } from '@/pages/item-page'

export function generateMetadata() {
  return writeControlMetadata('Item', '/components/item')
}

export default function ItemRoute() {
  return <ItemPage />
}
