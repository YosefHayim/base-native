import { createContext, type ReactNode, useContext, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { Entrance, type EntrancePreset } from '../motion/entrance'

type MessageAlign = 'start' | 'end'

interface MessageAlignShare {
  align: MessageAlign
}

type MessageDirection = Looks['rowStart'] | Looks['rowEnd']

type MessageFooterAlign = Looks['footerStart'] | Looks['footerEnd']

interface MessagePlacement {
  direction: MessageDirection
  footer: MessageFooterAlign
}

interface StringChildProps {
  children: ReactNode
  look: StyleProp<TextStyle>
}

interface MessageGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface MessageProps {
  children: ReactNode
  align?: MessageAlign
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface MessageAvatarProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface MessageContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface MessageHeaderProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface MessageFooterProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

type MessageStatusName = 'sent' | 'read'

type ReceiptLook = Looks['receiptSent'] | Looks['receiptRead']

interface MessageStatusProps {
  status: MessageStatusName
  label: string
  style?: StyleProp<ViewStyle>
}

interface MessageReactionProps {
  label: string
  count: number
  style?: StyleProp<ViewStyle>
}

function StringChild({ children, look }: StringChildProps) {
  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <Text style={look}>{children}</Text>
  }

  return children
}

export function MessageGroup({ children, style }: MessageGroupProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.group, style]}>{children}</View>
}

export function Message({
  children,
  align = 'start',
  style,
  entrance,
}: MessageProps) {
  const looks = useLooks(describeLooks)
  const chosenPlacement = pickMessagePlacement(align, looks)
  const share = { align }
  const messageStyle = [looks.message, chosenPlacement.direction, style]

  return (
    <Entrance preset={entrance} style={looks.message}>
      <sharedMessageAlign.Provider value={share}>
        <View style={messageStyle}>{children}</View>
      </sharedMessageAlign.Provider>
    </Entrance>
  )
}

export function MessageAvatar({ children, style }: MessageAvatarProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={[looks.avatar, style]}>
      <StringChild look={looks.avatarMark}>{children}</StringChild>
    </View>
  )
}

export function MessageContent({ children, style }: MessageContentProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.column, style]}>{children}</View>
}

export function MessageHeader({ children, style }: MessageHeaderProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={[looks.mutedRow, style]}>
      <StringChild look={looks.mutedText}>{children}</StringChild>
    </View>
  )
}

export function MessageFooter({ children, style }: MessageFooterProps) {
  const looks = useLooks(describeLooks)
  const share = useContext(sharedMessageAlign)
  const chosenPlacement = pickMessagePlacement(share.align, looks)

  return (
    <View style={[looks.mutedRow, chosenPlacement.footer, style]}>
      <StringChild look={looks.mutedText}>{children}</StringChild>
    </View>
  )
}

export function MessageStatus({ status, label, style }: MessageStatusProps) {
  const looks = useLooks(describeLooks)
  const receiptLook = pickReceiptLook(status, looks)

  return <Text style={[receiptLook, style]}>{label}</Text>
}

export function MessageReaction({ label, count, style }: MessageReactionProps) {
  const looks = useLooks(describeLooks)
  const [shownCount, setShownCount] = useState(count)

  function handlePress() {
    const countStep = 1
    const nextCount = shownCount + countStep

    setShownCount(nextCount)
  }

  const shownCountLabel = String(shownCount)
  const pressLabel = `${label} ${shownCountLabel}`

  function pickPressedLook({ pressed }: { pressed: boolean }) {
    if (pressed) {
      return [looks.reaction, looks.reactionPressed, style]
    }

    return [looks.reaction, style]
  }

  return (
    <Pressable
      accessibilityLabel={pressLabel}
      accessibilityRole="button"
      onPress={handlePress}
      style={pickPressedLook}
    >
      <Text style={looks.reactionLabel}>{label}</Text>
      <Text style={looks.reactionCount}>{shownCountLabel}</Text>
    </Pressable>
  )
}

const circleDivisor = 2
const lineWidth = 1

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    group: {
      flexDirection: 'column',
      alignSelf: 'stretch',
      width: '100%',
      gap: design.actionGap,
    },
    message: {
      alignItems: 'flex-start',
      width: '100%',
      minWidth: 0,
      gap: design.actionGap,
    },
    rowStart: {
      flexDirection: 'row',
    },
    rowEnd: {
      flexDirection: 'row-reverse',
    },
    avatar: {
      flexShrink: 0,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      width: design.controlHeight,
      height: design.controlHeight,
      borderRadius: design.controlHeight / circleDivisor,
      backgroundColor: design.secondary,
    },
    avatarMark: {
      color: design.secondaryForeground,
      fontSize: design.labelSize,
      textAlign: 'center',
    },
    column: {
      flexDirection: 'column',
      flexShrink: 1,
      // A flex child ignores shrink unless minWidth is 0.
      minWidth: 0,
      gap: design.actionGap,
    },
    mutedRow: {
      flexDirection: 'row',
      alignItems: 'center',
      maxWidth: '100%',
      minWidth: 0,
    },
    mutedText: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    footerStart: {
      justifyContent: 'flex-start',
    },
    footerEnd: {
      justifyContent: 'flex-end',
    },
    receiptSent: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    receiptRead: {
      color: design.primaryInk,
      fontSize: design.labelSize,
    },
    reaction: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
      paddingHorizontal: design.buttonPaddingSmall,
      paddingVertical: design.captionGap,
      borderWidth: lineWidth,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      backgroundColor: design.secondary,
    },
    reactionPressed: {
      backgroundColor: design.secondaryPressed,
    },
    reactionLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
    reactionCount: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickMessagePlacement(
  align: MessageAlign,
  looks: Looks,
): MessagePlacement {
  switch (align) {
    case 'start':
      return {
        direction: looks.rowStart,
        footer: looks.footerStart,
      }

    case 'end':
      return {
        direction: looks.rowEnd,
        footer: looks.footerEnd,
      }
  }
}

function pickReceiptLook(
  receipt: MessageStatusName,
  looks: Looks,
): ReceiptLook {
  switch (receipt) {
    case 'sent':
      return looks.receiptSent

    case 'read':
      return looks.receiptRead
  }
}

const messageAlignStart: MessageAlignShare = { align: 'start' }

const sharedMessageAlign = createContext<MessageAlignShare>(messageAlignStart)

prepareLooks(describeLooks)
