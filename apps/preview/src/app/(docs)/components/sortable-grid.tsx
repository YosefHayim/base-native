import copy from '@/copy/sortable-grid.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { SortableGridPage } from '@/pages/sortable-grid-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Sortable grid',
    '/components/sortable-grid',
    copy.description,
  )
}

export default function SortableGridRoute() {
  return <SortableGridPage />
}
