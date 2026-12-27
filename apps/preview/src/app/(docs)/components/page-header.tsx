import { writeControlMetadata } from '@/docs/page-metadata'
import { PageHeaderPage } from '@/pages/page-header-page'

export function generateMetadata() {
  return writeControlMetadata('Page header', '/components/page-header')
}

export default function PageHeaderRoute() {
  return <PageHeaderPage />
}
