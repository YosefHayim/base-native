import copy from '@/copy/data-table.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { DataTablePage } from '@/pages/data-table-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Data table',
    '/components/data-table',
    copy.description,
  )
}

export default function DataTableRoute() {
  return <DataTablePage />
}
