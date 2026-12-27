import { writeControlMetadata } from '@/docs/page-metadata'
import { SearchScreenPage } from '@/pages/search-screen-page'

export function generateMetadata() {
  return writeControlMetadata('Search screen', '/components/search-screen')
}

export default function SearchScreenRoute() {
  return <SearchScreenPage />
}
