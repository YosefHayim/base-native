import { writeControlMetadata } from '@/docs/page-metadata'
import { TablePage } from '@/pages/table-page'

export function generateMetadata() {
  return writeControlMetadata('Table')
}

export default function TableRoute() {
  return <TablePage />
}
