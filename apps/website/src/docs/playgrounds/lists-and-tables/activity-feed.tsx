import { ActivityFeed } from 'touchmade/activity-feed'

import copy from '@/copy/activity-feed.json'

import { createPlayground } from '@/docs/playground-section/playground'

const wideFrame = { width: 316, maxWidth: '100%' } as const

export const activityFeedPlayground = createPlayground({
  control: ActivityFeed,
  apiRows: copy.api,
  importsByPath: { 'touchmade/activity-feed': { ActivityFeed } },
  start: <ActivityFeed items={copy.items} style={wideFrame} />,
  leavesOut: ['defaultOpenItemIds', 'words'],
  dataTypes: { items: 'ActivityItem[]' },
})
