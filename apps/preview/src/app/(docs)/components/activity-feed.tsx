import copy from '@/copy/activity-feed.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ActivityFeedPage } from '@/pages/activity-feed-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Activity feed',
    '/components/activity-feed',
    copy.description,
  )
}

export default function ActivityFeedRoute() {
  return <ActivityFeedPage />
}
