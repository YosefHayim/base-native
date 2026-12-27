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
  View,
  type ViewStyle,
} from 'react-native'
import { Avatar, AvatarFallback, pickAvatarSize } from './avatar'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { FileIcon } from './file-icon'
import type { DrawnPerson } from './people-description'
import { Separator } from './separator'
import { Text } from './text'

export type ActivityFeedLayout = 'divided' | 'connected' | 'spaced'

type FeedLook = Looks['stacked'] | Looks['spaced']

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
  // Draws their face, as in Avatar, in place of the first letter.
  person?: Partial<DrawnPerson> | undefined
  action: string
  timeLabel: string
  unreadLabel: string
  message?: string | null
  fileName?: string | null
  fileKind?: string
  unread?: boolean
  showConnector?: boolean
  style?: StyleProp<ViewStyle>
}

interface ActivityFeedProps {
  children: ReactNode
  layout: ActivityFeedLayout
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

function ActivityMessage({ message }: ActivityMessageProps) {
  const looks = useLooks(describeLooks)
  const isMessageMissing = message == null

  if (isMessageMissing) {
    return null
  }

  return <Text style={looks.message}>{message}</Text>
}

function ActivityFileName({ fileName, fileKind }: ActivityFileNameProps) {
  const looks = useLooks(describeLooks)
  const isFileNameMissing = fileName == null

  if (isFileNameMissing) {
    return null
  }

  return (
    <View style={looks.fileLine}>
      <FileIcon kind={fileKind} size="sm" />
      <Text numberOfLines={1} style={looks.fileName}>
        {fileName}
      </Text>
    </View>
  )
}

function ActivityConnector({ isConnectorShown }: ActivityConnectorProps) {
  const looks = useLooks(describeLooks)
  const isConnectorHidden = isConnectorShown == false

  if (isConnectorHidden) {
    return null
  }

  return <View style={looks.connector} />
}

function ActivityUnreadDot({ isUnread, unreadLabel }: ActivityUnreadDotProps) {
  const looks = useLooks(describeLooks)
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
  person,
  action,
  timeLabel,
  unreadLabel,
  message = null,
  fileName = null,
  fileKind = 'document',
  unread: isUnread = false,
  showConnector: isConnectorShown = false,
  style,
}: ActivityFeedItemProps) {
  const looks = useLooks(describeLooks)
  const [isStillUnread, setIsStillUnread] = useState(isUnread)
  const initial = personName.slice(0, 1)

  function markRead() {
    setIsStillUnread(false)
  }

  function pickActivityLook({ pressed }: { pressed: boolean }) {
    if (pressed) {
      return [looks.activity, looks.activityPressed, style]
    }

    return [looks.activity, style]
  }

  return (
    <Pressable
      accessibilityLabel={personName}
      accessibilityRole="button"
      style={pickActivityLook}
      onPress={markRead}
    >
      <View style={looks.rail}>
        {person != null && (
          <Avatar name={personName} person={person} size="md" />
        )}

        {person == null && (
          <Avatar size="md">
            <AvatarFallback>{initial}</AvatarFallback>
          </Avatar>
        )}
        <ActivityConnector isConnectorShown={isConnectorShown} />
      </View>

      <View style={[looks.details, isConnectorShown && looks.connectedDetails]}>
        <View style={looks.heading}>
          <Text style={looks.sentence}>
            <Text style={looks.personName}>{personName}</Text>{' '}
            <Text style={looks.action}>{action}</Text>
          </Text>
          <ActivityUnreadDot
            isUnread={isStillUnread}
            unreadLabel={unreadLabel}
          />
          <Text style={looks.timeLabel}>{timeLabel}</Text>
        </View>

        <ActivityMessage message={message} />

        <ActivityFileName fileKind={fileKind} fileName={fileName} />
      </View>
    </Pressable>
  )
}

export function ActivityFeed({
  children,
  layout,
  style,
  entrance,
}: ActivityFeedProps) {
  const looks = useLooks(describeLooks)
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
    const activity = cloneElement(child, { showConnector: isConnectorShown })
    const isSeparatorShown = readIsSeparatorShown(index)

    if (isSeparatorShown) {
      return (
        <View key={child.key} style={looks.dividedActivity}>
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
  const feedLook = pickFeedLook(layout, looks)

  return (
    <Entrance preset={entrance} style={feedLook}>
      <View style={[feedLook, style]}>{activities}</View>
    </Entrance>
  )
}

const hairline = 1
const unreadDotSide = 8
const unreadDotRadius = unreadDotSide / 2
const pressedOpacity = 0.7

function describeLooks(design: Design) {
  const avatarSide = pickAvatarSize('md', design)

  const looks = StyleSheet.create({
    stacked: {
      alignSelf: 'stretch',
      width: '100%',
    },
    spaced: {
      alignSelf: 'stretch',
      width: '100%',
      gap: design.dialogGap,
    },
    dividedActivity: {
      gap: design.dialogGap,
    },
    activity: {
      position: 'relative',
      flexDirection: 'row',
      alignItems: 'stretch',
      gap: design.dialogGap,
      minHeight: avatarSide + design.dialogGap,
    },
    activityPressed: {
      opacity: pressedOpacity,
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
      marginTop: design.captionGap,
      backgroundColor: design.border,
    },
    details: {
      flex: 1,
      gap: design.actionGap,
    },
    connectedDetails: {
      paddingBottom: design.dialogGap,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: design.captionGap,
    },
    sentence: {
      flex: 1,
      minWidth: 0,
      fontSize: design.labelSize,
    },
    personName: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    action: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    timeLabel: {
      fontVariant: ['tabular-nums'],
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    message: {
      color: design.foreground,
      fontSize: design.bodySize,
    },
    fileLine: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      maxWidth: '100%',
      gap: design.actionGap,
      padding: design.actionGap,
      borderWidth: hairline,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
    },
    fileName: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
    },
    unreadDot: {
      marginTop: design.captionGap,
      width: unreadDotSide,
      height: unreadDotSide,
      borderRadius: unreadDotRadius,
      backgroundColor: design.primary,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickFeedLook(layout: ActivityFeedLayout, looks: Looks): FeedLook {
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

prepareLooks(describeLooks)
