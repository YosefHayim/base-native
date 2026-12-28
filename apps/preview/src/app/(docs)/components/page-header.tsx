import copy from '@/copy/page-header.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { PageHeaderPage } from '@/pages/page-header-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Page header',
    '/components/page-header',
    copy.description,
  )
}

export default function PageHeaderRoute() {
  return <PageHeaderPage />
}
