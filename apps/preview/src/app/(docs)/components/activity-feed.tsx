import { writeControlMetadata } from '@/docs/page-metadata'
import { ActivityFeedPage } from '@/pages/activity-feed-page'

export function generateMetadata() {
  return writeControlMetadata('Activity feed')
}

export default function ActivityFeedRoute() {
  return <ActivityFeedPage />
}
