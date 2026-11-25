import type { ReactElement, ReactNode } from 'react'
import {
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

type EmptyMediaVariant = 'default' | 'icon'

interface EmptyProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface EmptyHeaderProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface EmptyMediaProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  variant?: EmptyMediaVariant
}

interface EmptyTitleProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface EmptyDescriptionProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface EmptyContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function Empty({ children, style, entrance = 'rise' }: EmptyProps) {
  return (
    <Entrance preset={entrance} style={[looks.empty, style]}>
      <View style={[looks.empty, style]}>{children}</View>
    </Entrance>
  )
}

export function EmptyHeader({ children, style }: EmptyHeaderProps) {
  return <View style={[looks.header, style]}>{children}</View>
}

export function EmptyMedia({
  children,
  style,
  variant = 'default',
}: EmptyMediaProps): ReactElement {
  switch (variant) {
    case 'icon':
      return <View style={[looks.mediaIcon, style]}>{children}</View>

    case 'default': {
      const isStyleMissing = style == null

      if (isStyleMissing) {
        return <View>{children}</View>
      }

      return <View style={style}>{children}</View>
    }
  }
}

export function EmptyTitle({ children, style }: EmptyTitleProps) {
  return (
    <Text accessibilityRole="header" style={[looks.title, style]}>
      {children}
    </Text>
  )
}

export function EmptyDescription({ children, style }: EmptyDescriptionProps) {
  return <Text style={[looks.description, style]}>{children}</Text>
}

export function EmptyContent({ children, style }: EmptyContentProps) {
  return <View style={[looks.content, style]}>{children}</View>
}

const emptyBorderWidth = 1
const EMPTY_MEDIA_ICON_SIZE = 40

const looks = StyleSheet.create({
  empty: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.dialogGap,
    width: '100%',
    padding: theme.dialogPadding,
    borderWidth: emptyBorderWidth,
    borderStyle: 'dashed',
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
  },
  header: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: theme.actionGap,
    width: '100%',
  },
  mediaIcon: {
    width: EMPTY_MEDIA_ICON_SIZE,
    height: EMPTY_MEDIA_ICON_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
  title: {
    alignSelf: 'stretch',
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '500',
    textAlign: 'center',
  },
  description: {
    alignSelf: 'stretch',
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    textAlign: 'center',
  },
  content: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: theme.dialogGap,
    width: '100%',
  },
})
