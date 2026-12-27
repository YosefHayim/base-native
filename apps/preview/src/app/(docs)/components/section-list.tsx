import { writeControlMetadata } from '@/docs/page-metadata'
import { SectionListPage } from '@/pages/section-list-page'

export function generateMetadata() {
  return writeControlMetadata('Section list', '/components/section-list')
}

export default function SectionListRoute() {
  return <SectionListPage />
}
