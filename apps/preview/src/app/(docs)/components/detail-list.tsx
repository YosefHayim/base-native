import { writeControlMetadata } from '@/docs/page-metadata'
import { DetailListPage } from '@/pages/detail-list-page'

export function generateMetadata() {
  return writeControlMetadata('Detail list', '/components/detail-list')
}

export default function DetailListRoute() {
  return <DetailListPage />
}
