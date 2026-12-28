import copy from '@/copy/reorder-list.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ReorderListPage } from '@/pages/reorder-list-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Reorder list',
    '/components/reorder-list',
    copy.description,
  )
}

export default function ReorderListRoute() {
  return <ReorderListPage />
}
