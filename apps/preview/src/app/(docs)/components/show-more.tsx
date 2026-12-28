import copy from '@/copy/show-more.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ShowMorePage } from '@/pages/show-more-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Show more',
    '/components/show-more',
    copy.description,
  )
}

export default function ShowMoreRoute() {
  return <ShowMorePage />
}
