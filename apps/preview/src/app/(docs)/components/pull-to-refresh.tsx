import copy from '@/copy/pull-to-refresh.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { PullToRefreshPage } from '@/pages/pull-to-refresh-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Pull to refresh',
    '/components/pull-to-refresh',
    copy.description,
  )
}

export default function PullToRefreshRoute() {
  return <PullToRefreshPage />
}
