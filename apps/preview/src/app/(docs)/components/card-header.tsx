import { writeControlMetadata } from '@/docs/page-metadata'
import { CardHeaderPage } from '@/pages/card-header-page'

export function generateMetadata() {
  return writeControlMetadata('Card header')
}

export default function CardHeaderRoute() {
  return <CardHeaderPage />
}
