import { ActivityFeed, ActivityFeedItem } from 'base-native/activity-feed'
import { theme } from 'base-native/theme'
import { StyleSheet } from 'react-native'

import copy from '@/copy/activity-feed.json'

interface ConnectedActivity {
  personName: string
  action: string
  timeLabel: string
  fileName: string | null
  fileKind: string
  isUnread: boolean
}

const connectedActivities: readonly ConnectedActivity[] = [
  {
    personName: copy.firstPersonName,
    action: copy.firstAction,
    timeLabel: copy.firstTimeLabel,
    fileName: copy.firstFileName,
    fileKind: 'pdf',
    isUnread: true,
  },
  {
    personName: copy.secondPersonName,
    action: copy.secondAction,
    timeLabel: copy.secondTimeLabel,
    fileName: null,
    fileKind: 'document',
    isUnread: false,
  },
  {
    personName: copy.thirdPersonName,
    action: copy.thirdAction,
    timeLabel: copy.thirdTimeLabel,
    fileName: null,
    fileKind: 'document',
    isUnread: false,
  },
]

function showConnectedActivity(activity: ConnectedActivity) {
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

export function ActivityFeedPreview() {
  const activities = connectedActivities.map(showConnectedActivity)

  return (
    <ActivityFeed layout="connected" style={looks.feed}>
      {activities}
    </ActivityFeed>
  )
}

const looks = StyleSheet.create({
  feed: {
    width: '100%',
    maxWidth: theme.dialogMaxWidth,
  },
})
