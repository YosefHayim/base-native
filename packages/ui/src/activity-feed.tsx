import {
  Children,
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useState,
} from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { Avatar, AvatarFallback, pickAvatarSize } from './avatar'
import { Entrance, type EntrancePreset } from './entrance'
import { FileIcon } from './file-icon'
import { Separator } from './separator'
import { theme } from './theme'

export type ActivityFeedLayout = 'divided' | 'connected' | 'spaced'

type FeedLook = (typeof looks)['stacked'] | (typeof looks)['spaced']

interface ActivityMessageProps {
  message: string | null
}

interface ActivityFileNameProps {
  fileName: string | null
  fileKind: string
}

interface ActivityConnectorProps {
  isConnectorShown: boolean
}

interface ActivityUnreadDotProps {
  isUnread: boolean
  unreadLabel: string
}

interface ActivityFeedItemProps {
  personName: string
  action: string
  timeLabel: string
  unreadLabel: string
  message?: string | null
  fileName?: string | null
  fileKind?: string
  isUnread?: boolean
  isConnectorShown?: boolean
}

interface ActivityFeedProps {
  children: ReactNode
  layout: ActivityFeedLayout
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

function ActivityMessage({ message }: ActivityMessageProps) {
  const isMessageMissing = message == null

  if (isMessageMissing) {
    return null
  }

  return <Text style={looks.message}>{message}</Text>
}

function ActivityFileName({ fileName, fileKind }: ActivityFileNameProps) {
  const isFileNameMissing = fileName == null

  if (isFileNameMissing) {
    return null
  }

  return (
    <View style={looks.fileLine}>
      <FileIcon kind={fileKind} size="s" />
      <Text style={looks.fileName}>{fileName}</Text>
    </View>
  )
}

function ActivityConnector({ isConnectorShown }: ActivityConnectorProps) {
  const isConnectorHidden = isConnectorShown == false

  if (isConnectorHidden) {
    return null
  }

  return <View style={looks.connector} />
}

function ActivityUnreadDot({ isUnread, unreadLabel }: ActivityUnreadDotProps) {
  const isRead = isUnread == false

  if (isRead) {
    return null
  }

  return (
    <View
      accessibilityLabel={unreadLabel}
      accessibilityRole="image"
      style={looks.unreadDot}
    />
  )
}

export function ActivityFeedItem({
  personName,
  action,
  timeLabel,
  unreadLabel,
  message = null,
  fileName = null,
  fileKind = 'document',
  isUnread = false,
  isConnectorShown = false,
}: ActivityFeedItemProps) {
  const [isStillUnread, setIsStillUnread] = useState(isUnread)
  const initial = personName.slice(0, 1)

  function markRead() {
    setIsStillUnread(false)
  }

  return (
    <Pressable
      accessibilityLabel={personName}
      accessibilityRole="button"
      style={looks.activity}
      onPress={markRead}
    >
      <View style={looks.rail}>
        <Avatar size="default">
          <AvatarFallback>{initial}</AvatarFallback>
        </Avatar>
        <ActivityConnector isConnectorShown={isConnectorShown} />
      </View>

      <View style={looks.details}>
        <View style={looks.heading}>
          <Text style={looks.personName}>{personName}</Text>
          <Text style={looks.action}>{action}</Text>
          <Text style={looks.timeLabel}>{timeLabel}</Text>
        </View>

        <ActivityMessage message={message} />

        <ActivityFileName fileKind={fileKind} fileName={fileName} />
      </View>

      <ActivityUnreadDot isUnread={isStillUnread} unreadLabel={unreadLabel} />
    </Pressable>
  )
}

export function ActivityFeed({
  children,
  layout,
  style,
  entrance = 'rise',
}: ActivityFeedProps) {
  const activityCount = Children.count(children)
  const lastIndex = activityCount - 1

  function readIsConnectorShown(index: number): boolean {
    const isNotConnected = layout != 'connected'

    if (isNotConnected) {
      return false
    }

    const isLast = index == lastIndex

    if (isLast) {
      return false
    }

    return true
  }

  function readIsSeparatorShown(index: number): boolean {
    const isNotDivided = layout != 'divided'

    if (isNotDivided) {
      return false
    }

    const isFirst = index == 0

    if (isFirst) {
      return false
    }

    return true
  }

  function showActivityElement(
    child: ReactElement<ActivityFeedItemProps>,
    index: number,
  ): ReactElement {
    const isConnectorShown = readIsConnectorShown(index)
    const activity = cloneElement(child, { isConnectorShown })
    const isSeparatorShown = readIsSeparatorShown(index)

    if (isSeparatorShown) {
      return (
        <View key={child.props.personName} style={looks.dividedActivity}>
          <Separator />
          {activity}
        </View>
      )
    }

    return activity
  }

  function showActivity(child: ReactNode, index: number): ReactNode {
    if (isActivityElement(child)) {
      return showActivityElement(child, index)
    }

    return child
  }

  const activities = Children.map(children, showActivity)
  const feedLook = pickFeedLook(layout)

  return (
    <Entrance preset={entrance} style={feedLook}>
      <View style={[feedLook, style]}>{activities}</View>
    </Entrance>
  )
}

const hairline = 1
const UNREAD_DOT_SIDE = 8
const avatarSide = pickAvatarSize('default')
const unreadDotRadius = UNREAD_DOT_SIDE / 2
const activityMinHeight = avatarSide + theme.dialogGap

const looks = StyleSheet.create({
  stacked: {
    alignSelf: 'stretch',
    width: '100%',
  },
  spaced: {
    alignSelf: 'stretch',
    width: '100%',
    gap: theme.dialogGap,
  },
  dividedActivity: {
    gap: theme.dialogGap,
  },
  activity: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: theme.dialogGap,
    minHeight: activityMinHeight,
  },
  rail: {
    width: avatarSide,
    flexShrink: 0,
    alignItems: 'center',
    alignSelf: 'stretch',
  },
  connector: {
    width: hairline,
    flexGrow: 1,
    marginTop: theme.captionGap,
    backgroundColor: theme.border,
  },
  details: {
    flex: 1,
    gap: theme.actionGap,
    paddingEnd: theme.dialogGap,
  },
  heading: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    gap: theme.captionGap,
  },
  personName: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  action: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  timeLabel: {
    marginStart: 'auto',
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  message: {
    color: theme.foreground,
    fontSize: theme.bodySize,
  },
  fileLine: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: theme.actionGap,
    padding: theme.actionGap,
    borderWidth: hairline,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
  },
  fileName: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  unreadDot: {
    position: 'absolute',
    top: 0,
    end: 0,
    width: UNREAD_DOT_SIDE,
    height: UNREAD_DOT_SIDE,
    borderRadius: unreadDotRadius,
    backgroundColor: theme.foreground,
  },
})

function pickFeedLook(layout: ActivityFeedLayout): FeedLook {
  switch (layout) {
    case 'divided':
      return looks.stacked

    case 'connected':
      return looks.stacked

    case 'spaced':
      return looks.spaced
  }
}

function isActivityElement(
  child: ReactNode,
): child is ReactElement<ActivityFeedItemProps> {
  return isValidElement(child)
}
