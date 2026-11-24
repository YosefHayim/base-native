import { createContext, type ReactNode, useContext } from 'react'
import {
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { theme } from './theme'

type MessageAlign = 'start' | 'end'

interface MessageAlignShare {
  align: MessageAlign
}

const messageAlignStart: MessageAlignShare = { align: 'start' }

const sharedMessageAlign = createContext<MessageAlignShare>(messageAlignStart)

const circleDivisor = 2

const looks = StyleSheet.create({
  group: {
    flexDirection: 'column',
    alignSelf: 'stretch',
    width: '100%',
    gap: theme.actionGap,
  },
  message: {
    alignItems: 'flex-start',
    width: '100%',
    minWidth: 0,
    gap: theme.actionGap,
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
    width: theme.controlHeight,
    height: theme.controlHeight,
    borderRadius: theme.controlHeight / circleDivisor,
    backgroundColor: theme.secondary,
  },
  avatarMark: {
    color: theme.secondaryForeground,
    fontSize: theme.labelSize,
    textAlign: 'center',
  },
  column: {
    flexDirection: 'column',
    flexShrink: 1,
    // A flex child ignores shrink unless minWidth is 0.
    minWidth: 0,
    gap: theme.actionGap,
  },
  mutedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: '100%',
    minWidth: 0,
  },
  mutedText: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  footerStart: {
    justifyContent: 'flex-start',
  },
  footerEnd: {
    justifyContent: 'flex-end',
  },
})

type MessageDirection = (typeof looks)['rowStart'] | (typeof looks)['rowEnd']

type MessageFooterAlign =
  | (typeof looks)['footerStart']
  | (typeof looks)['footerEnd']

interface MessagePlacement {
  direction: MessageDirection
  footer: MessageFooterAlign
}

function pickMessagePlacement(align: MessageAlign): MessagePlacement {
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

interface StringChildProps {
  children: ReactNode
  look: StyleProp<TextStyle>
}

function StringChild({ children, look }: StringChildProps) {
  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <Text style={look}>{children}</Text>
  }

  return children
}

interface MessageGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function MessageGroup({ children, style }: MessageGroupProps) {
  return <View style={[looks.group, style]}>{children}</View>
}

interface MessageProps {
  children: ReactNode
  align?: MessageAlign
  style?: StyleProp<ViewStyle>
}

export function Message({ children, align = 'start', style }: MessageProps) {
  const chosenPlacement = pickMessagePlacement(align)
  const share = { align }

  return (
    <sharedMessageAlign.Provider value={share}>
      <View style={[looks.message, chosenPlacement.direction, style]}>
        {children}
      </View>
    </sharedMessageAlign.Provider>
  )
}

interface MessageAvatarProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function MessageAvatar({ children, style }: MessageAvatarProps) {
  return (
    <View style={[looks.avatar, style]}>
      <StringChild look={looks.avatarMark}>{children}</StringChild>
    </View>
  )
}

interface MessageContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function MessageContent({ children, style }: MessageContentProps) {
  return <View style={[looks.column, style]}>{children}</View>
}

interface MessageHeaderProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function MessageHeader({ children, style }: MessageHeaderProps) {
  return (
    <View style={[looks.mutedRow, style]}>
      <StringChild look={looks.mutedText}>{children}</StringChild>
    </View>
  )
}

interface MessageFooterProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function MessageFooter({ children, style }: MessageFooterProps) {
  const share = useContext(sharedMessageAlign)
  const chosenPlacement = pickMessagePlacement(share.align)

  return (
    <View style={[looks.mutedRow, chosenPlacement.footer, style]}>
      <StringChild look={looks.mutedText}>{children}</StringChild>
    </View>
  )
}
