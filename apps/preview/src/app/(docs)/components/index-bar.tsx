import copy from '@/copy/index-bar.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { IndexBarPage } from '@/pages/index-bar-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Index bar',
    '/components/index-bar',
    copy.description,
  )
}

export default function IndexBarRoute() {
  return <IndexBarPage />
}
