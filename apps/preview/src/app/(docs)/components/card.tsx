import copy from '@/copy/card.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { CardPage } from '@/pages/card-page'

export function generateMetadata() {
  return writeControlMetadata('Card', '/components/card', copy.description)
}

export default function CardRoute() {
  return <CardPage />
}
