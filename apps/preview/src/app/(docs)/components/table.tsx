import copy from '@/copy/table.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { TablePage } from '@/pages/table-page'

export function generateMetadata() {
  return writeControlMetadata('Table', '/components/table', copy.description)
}

export default function TableRoute() {
  return <TablePage />
}
