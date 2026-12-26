import { writeControlMetadata } from '@/docs/page-metadata'
import { PaginationPage } from '@/pages/pagination-page'

export function generateMetadata() {
  return writeControlMetadata('Pagination')
}

export default function PaginationRoute() {
  return <PaginationPage />
}
