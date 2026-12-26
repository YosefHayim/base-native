import { writeControlMetadata } from '@/docs/page-metadata'
import { SortableTablePage } from '@/pages/sortable-table-page'

export function generateMetadata() {
  return writeControlMetadata('Sortable table')
}

export default function SortableTableRoute() {
  return <SortableTablePage />
}
