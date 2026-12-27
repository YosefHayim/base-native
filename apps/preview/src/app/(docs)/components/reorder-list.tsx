import { writeControlMetadata } from '@/docs/page-metadata'
import { ReorderListPage } from '@/pages/reorder-list-page'

export function generateMetadata() {
  return writeControlMetadata('Reorder list', '/components/reorder-list')
}

export default function ReorderListRoute() {
  return <ReorderListPage />
}
