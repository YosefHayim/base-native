import { ActivityFeed, ActivityFeedItem } from 'base-native/activity-feed'

import copy from '@/copy/activity-feed.json'

import { createPlayground } from '../playground-section/playground'

const wideFrame = { width: 316, maxWidth: '100%' } as const

export const activityFeedPlayground = createPlayground({
  control: ActivityFeed,
  apiRows: copy.api,
  importsByPath: {
    'base-native/activity-feed': { ActivityFeed, ActivityFeedItem },
  },
  start: (
    <ActivityFeed layout="connected" style={wideFrame}>
      <ActivityFeedItem
        personName={copy.firstPersonName}
        action={copy.firstAction}
        timeLabel={copy.firstTimeLabel}
        unreadLabel={copy.unreadLabel}
        fileName={copy.firstFileName}
        unread
      />
      <ActivityFeedItem
        personName={copy.secondPersonName}
        action={copy.secondAction}
        timeLabel={copy.secondTimeLabel}
        unreadLabel={copy.unreadLabel}
        message={copy.secondMessage}
      />
      <ActivityFeedItem
        personName={copy.thirdPersonName}
        action={copy.thirdAction}
        timeLabel={copy.thirdTimeLabel}
        unreadLabel={copy.unreadLabel}
      />
    </ActivityFeed>
  ),
})
