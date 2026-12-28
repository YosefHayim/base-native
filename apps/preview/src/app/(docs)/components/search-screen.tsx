import copy from '@/copy/search-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { SearchScreenPage } from '@/pages/search-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Search screen',
    '/components/search-screen',
    copy.description,
  )
}

export default function SearchScreenRoute() {
  return <SearchScreenPage />
}
