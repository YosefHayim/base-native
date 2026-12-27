import { writeControlMetadata } from '@/docs/page-metadata'
import { CardPage } from '@/pages/card-page'

export function generateMetadata() {
  return writeControlMetadata('Card', '/components/card')
}

export default function CardRoute() {
  return <CardPage />
}
