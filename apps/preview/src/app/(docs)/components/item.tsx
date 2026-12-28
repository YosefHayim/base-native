import copy from '@/copy/item.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ItemPage } from '@/pages/item-page'

export function generateMetadata() {
  return writeControlMetadata('Item', '/components/item', copy.description)
}

export default function ItemRoute() {
  return <ItemPage />
}
