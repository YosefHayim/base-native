import copy from '@/copy/ranked-list.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { RankedListPage } from '@/pages/ranked-list-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Ranked list',
    '/components/ranked-list',
    copy.description,
  )
}

export default function RankedListRoute() {
  return <RankedListPage />
}
