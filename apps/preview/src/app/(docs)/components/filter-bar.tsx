import copy from '@/copy/filter-bar.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { FilterBarPage } from '@/pages/filter-bar-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Filter bar',
    '/components/filter-bar',
    copy.description,
  )
}

export default function FilterBarRoute() {
  return <FilterBarPage />
}
