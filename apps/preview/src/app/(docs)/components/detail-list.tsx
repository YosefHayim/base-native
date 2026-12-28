import copy from '@/copy/detail-list.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { DetailListPage } from '@/pages/detail-list-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Detail list',
    '/components/detail-list',
    copy.description,
  )
}

export default function DetailListRoute() {
  return <DetailListPage />
}
