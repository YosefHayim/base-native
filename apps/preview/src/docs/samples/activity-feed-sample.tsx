import { ActivityFeed, ActivityFeedItem } from 'base-native/activity-feed'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/activity-feed.json'

interface FeedActivity {
  action: string
  fileKind: string
  fileName: string | null
  isUnread: boolean
  personName: string
  timeLabel: string
}

export function ActivityFeedSample() {
  return (
    <View style={looks.plate}>
      <ActivityFeed entrance="none" layout="connected">
        {connectedActivities.map(showFeedActivity)}
      </ActivityFeed>
    </View>
  )
}

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
})

function showFeedActivity(activity: FeedActivity) {
  return (
    <ActivityFeedItem
      key={activity.personName}
      action={activity.action}
      fileKind={activity.fileKind}
      fileName={activity.fileName}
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
    fileKind: 'pdf',
    fileName: copy.firstFileName,
    isUnread: true,
    personName: copy.firstPersonName,
    timeLabel: copy.firstTimeLabel,
  },
  {
    action: copy.secondAction,
    fileKind: 'document',
    fileName: null,
    isUnread: false,
    personName: copy.secondPersonName,
    timeLabel: copy.secondTimeLabel,
  },
  {
    action: copy.thirdAction,
    fileKind: 'document',
    fileName: null,
    isUnread: false,
    personName: copy.thirdPersonName,
    timeLabel: copy.thirdTimeLabel,
  },
]
