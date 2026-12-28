import copy from '@/copy/section-header.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { SectionHeaderPage } from '@/pages/section-header-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Section header',
    '/components/section-header',
    copy.description,
  )
}

export default function SectionHeaderRoute() {
  return <SectionHeaderPage />
}
