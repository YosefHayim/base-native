import copy from '@/copy/section-list.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { SectionListPage } from '@/pages/section-list-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Section list',
    '/components/section-list',
    copy.description,
  )
}

export default function SectionListRoute() {
  return <SectionListPage />
}
