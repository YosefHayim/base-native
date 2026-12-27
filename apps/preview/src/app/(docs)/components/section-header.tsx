import { writeControlMetadata } from '@/docs/page-metadata'
import { SectionHeaderPage } from '@/pages/section-header-page'

export function generateMetadata() {
  return writeControlMetadata('Section header', '/components/section-header')
}

export default function SectionHeaderRoute() {
  return <SectionHeaderPage />
}
