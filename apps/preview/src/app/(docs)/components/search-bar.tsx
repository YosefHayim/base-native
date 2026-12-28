import copy from '@/copy/search-bar.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { SearchBarPage } from '@/pages/search-bar-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Search bar',
    '/components/search-bar',
    copy.description,
  )
}

export default function SearchBarRoute() {
  return <SearchBarPage />
}
