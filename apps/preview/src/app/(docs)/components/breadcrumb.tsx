import copy from '@/copy/breadcrumb.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { BreadcrumbPage } from '@/pages/breadcrumb-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Breadcrumb',
    '/components/breadcrumb',
    copy.description,
  )
}

export default function BreadcrumbRoute() {
  return <BreadcrumbPage />
}
