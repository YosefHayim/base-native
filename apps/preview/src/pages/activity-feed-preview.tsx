import { ActivityFeed, ActivityFeedItem } from 'base-native/activity-feed'
import { design } from 'base-native/design'
import { StyleSheet } from 'react-native'
import copy from '@/copy/activity-feed.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const DOCUMENT_FILE_KIND = 'document'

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
    fileKind: DOCUMENT_FILE_KIND,
    isUnread: false,
  },
  {
    personName: copy.thirdPersonName,
    action: copy.thirdAction,
    timeLabel: copy.thirdTimeLabel,
    fileName: null,
    fileKind: DOCUMENT_FILE_KIND,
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
      unread={activity.isUnread}
      personName={activity.personName}
      timeLabel={activity.timeLabel}
      unreadLabel={copy.unreadLabel}
    />
  )
}

export function ActivityFeedPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.connectedNote} title={copy.connectedTitle}>
        <SampleCase
          api={copy.connectedApi}
          name={copy.connectedName}
          span="half"
        >
          <ActivityFeed entrance="none" layout="connected" style={looks.feed}>
            {connectedActivities.map(showConnectedActivity)}
          </ActivityFeed>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  feed: {
    width: '100%',
    maxWidth: design.dialogMaxWidth,
  },
})
