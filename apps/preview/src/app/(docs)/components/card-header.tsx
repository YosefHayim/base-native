import copy from '@/copy/card-header.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { CardHeaderPage } from '@/pages/card-header-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Card header',
    '/components/card-header',
    copy.description,
  )
}

export default function CardHeaderRoute() {
  return <CardHeaderPage />
}
