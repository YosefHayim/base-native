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
import { prepareStyles, useStyles } from '../design/design-provider'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'

type MessageAlign = 'start' | 'end'

interface MessageAlignShare {
  align: MessageAlign
}

type MessageDirection = Styles['rowStart'] | Styles['rowEnd']

type MessageFooterAlign = Styles['footerStart'] | Styles['footerEnd']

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

type ReceiptLook = Styles['receiptSent'] | Styles['receiptRead']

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
  if (typeof children == 'string') {
    return <Text style={look}>{children}</Text>
  }

  return children
}

export function MessageGroup({ children, style }: MessageGroupProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.group, style]}>{children}</View>
}

export function Message({
  children,
  align = 'start',
  style,
  entrance,
}: MessageProps) {
  const styles = useStyles(createStyles)
  const chosenPlacement = pickMessagePlacement(align, styles)
  const share = { align }
  const messageStyle = [styles.message, chosenPlacement.direction, style]

  return (
    <Entrance preset={entrance} style={styles.message}>
      <SharedMessageAlign value={share}>
        <View style={messageStyle}>{children}</View>
      </SharedMessageAlign>
    </Entrance>
  )
}

export function MessageAvatar({ children, style }: MessageAvatarProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={[styles.avatar, style]}>
      <StringChild look={styles.avatarMark}>{children}</StringChild>
    </View>
  )
}

export function MessageContent({ children, style }: MessageContentProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.column, style]}>{children}</View>
}

export function MessageHeader({ children, style }: MessageHeaderProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={[styles.mutedRow, style]}>
      <StringChild look={styles.mutedText}>{children}</StringChild>
    </View>
  )
}

export function MessageFooter({ children, style }: MessageFooterProps) {
  const styles = useStyles(createStyles)
  const share = useContext(SharedMessageAlign)
  const chosenPlacement = pickMessagePlacement(share.align, styles)

  return (
    <View style={[styles.mutedRow, chosenPlacement.footer, style]}>
      <StringChild look={styles.mutedText}>{children}</StringChild>
    </View>
  )
}

export function MessageStatus({ status, label, style }: MessageStatusProps) {
  const styles = useStyles(createStyles)
  const receiptLook = pickReceiptLook(status, styles)

  return <Text style={[receiptLook, style]}>{label}</Text>
}

export function MessageReaction({ label, count, style }: MessageReactionProps) {
  const styles = useStyles(createStyles)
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
      return [styles.reaction, styles.reactionPressed, style]
    }

    return [styles.reaction, style]
  }

  return (
    <Pressable
      accessibilityLabel={pressLabel}
      accessibilityRole="button"
      onPress={handlePress}
      style={pickPressedLook}
    >
      <Text style={styles.reactionLabel}>{label}</Text>
      <Text style={styles.reactionCount}>{shownCountLabel}</Text>
    </Pressable>
  )
}

const circleDivisor = 2

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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
      borderWidth: 1,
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

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickMessagePlacement(
  align: MessageAlign,
  styles: Styles,
): MessagePlacement {
  switch (align) {
    case 'start':
      return {
        direction: styles.rowStart,
        footer: styles.footerStart,
      }

    case 'end':
      return {
        direction: styles.rowEnd,
        footer: styles.footerEnd,
      }
  }
}

function pickReceiptLook(
  receipt: MessageStatusName,
  styles: Styles,
): ReceiptLook {
  switch (receipt) {
    case 'sent':
      return styles.receiptSent

    case 'read':
      return styles.receiptRead
  }
}

const messageAlignStart: MessageAlignShare = { align: 'start' }

const SharedMessageAlign = createContext<MessageAlignShare>(messageAlignStart)

prepareStyles(createStyles)
