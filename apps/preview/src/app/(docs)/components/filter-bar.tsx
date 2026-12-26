import { writeControlMetadata } from '@/docs/page-metadata'
import { FilterBarPage } from '@/pages/filter-bar-page'

export function generateMetadata() {
  return writeControlMetadata('Filter bar')
}

export default function FilterBarRoute() {
  return <FilterBarPage />
}
