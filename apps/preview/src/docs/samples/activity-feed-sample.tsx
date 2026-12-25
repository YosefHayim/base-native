import { ActivityFeed, ActivityFeedItem } from 'base-native/activity-feed'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/activity-feed.json'

import { FittedSample } from './sample-frame'

interface FeedActivity {
  action: string
  isUnread: boolean
  personName: string
  timeLabel: string
}

export function ActivityFeedSample() {
  return (
    <FittedSample sampleHeight={feedSampleHeight} sampleWidth={feedSampleWidth}>
      <View style={looks.page}>
        <ActivityFeed entrance="none" layout="connected">
          {connectedActivities.map(showFeedActivity)}
        </ActivityFeed>
      </View>
    </FittedSample>
  )
}

const feedSampleWidth = 280
const feedSampleHeight = 168

const looks = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'center',
  },
})

function showFeedActivity(activity: FeedActivity) {
  return (
    <ActivityFeedItem
      key={activity.personName}
      action={activity.action}
      fileKind="document"
      fileName={null}
      isUnread={activity.isUnread}
      personName={activity.personName}
      timeLabel={activity.timeLabel}
      unreadLabel={copy.unreadLabel}
    />
  )
}

const connectedActivities: readonly FeedActivity[] = [
  {
    action: copy.firstAction,
    isUnread: true,
    personName: copy.firstPersonName,
    timeLabel: copy.firstTimeLabel,
  },
  {
    action: copy.secondAction,
    isUnread: false,
    personName: copy.secondPersonName,
    timeLabel: copy.secondTimeLabel,
  },
]
