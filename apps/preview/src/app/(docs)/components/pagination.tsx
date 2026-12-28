import copy from '@/copy/pagination.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { PaginationPage } from '@/pages/pagination-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Pagination',
    '/components/pagination',
    copy.description,
  )
}

export default function PaginationRoute() {
  return <PaginationPage />
}
