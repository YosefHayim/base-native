import { writeControlMetadata } from '@/docs/page-metadata'
import { DataTablePage } from '@/pages/data-table-page'

export function generateMetadata() {
  return writeControlMetadata('Data table')
}

export default function DataTableRoute() {
  return <DataTablePage />
}
