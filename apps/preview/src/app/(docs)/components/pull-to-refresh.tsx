import { writeControlMetadata } from '@/docs/page-metadata'
import { PullToRefreshPage } from '@/pages/pull-to-refresh-page'

export function generateMetadata() {
  return writeControlMetadata('Pull to refresh')
}

export default function PullToRefreshRoute() {
  return <PullToRefreshPage />
}
