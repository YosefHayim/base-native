import { writeControlMetadata } from '@/docs/page-metadata'
import { SearchBarPage } from '@/pages/search-bar-page'

export function generateMetadata() {
  return writeControlMetadata('Search bar')
}

export default function SearchBarRoute() {
  return <SearchBarPage />
}
