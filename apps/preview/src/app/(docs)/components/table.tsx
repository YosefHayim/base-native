import { writeControlMetadata } from '@/docs/page-metadata'
import { TablePage } from '@/pages/table-page'

export function generateMetadata() {
  return writeControlMetadata('Table', '/components/table')
}

export default function TableRoute() {
  return <TablePage />
}
