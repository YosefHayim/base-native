// Follows the open source component of Untitled UI under the MIT License.
// Copyright (c) 2025 Untitled UI. Keep this note and the full license with it:
// https://github.com/touchmade/touchmade/blob/main/packages/ui/licenses/untitled-ui.txt
import type { ReactElement, ReactNode } from 'react'
import {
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

export function Empty({ children, style, entrance }: EmptyProps) {
  const looks = useLooks(describeLooks)

  return (
    <Entrance preset={entrance} style={[looks.empty, style]}>
      {children}
    </Entrance>
  )
}

export function EmptyHeader({ children, style }: EmptyHeaderProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.header, style]}>{children}</View>
}

export function EmptyMedia({
  children,
  style,
  variant = 'default',
}: EmptyMediaProps): ReactElement {
  const looks = useLooks(describeLooks)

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
  const looks = useLooks(describeLooks)

  return (
    <Text accessibilityRole="header" style={[looks.title, style]}>
      {children}
    </Text>
  )
}

export function EmptyDescription({ children, style }: EmptyDescriptionProps) {
  const looks = useLooks(describeLooks)

  return <Text style={[looks.description, style]}>{children}</Text>
}

export function EmptyContent({ children, style }: EmptyContentProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.content, style]}>{children}</View>
}

const emptyBorderWidth = 1
const EMPTY_MEDIA_ICON_SIZE = 40

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    empty: {
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.dialogGap,
      width: '100%',
      padding: design.dialogPadding,
      borderWidth: emptyBorderWidth,
      borderStyle: 'dashed',
      borderColor: design.border,
      borderRadius: design.radiusLarge,
    },
    header: {
      flexDirection: 'column',
      alignItems: 'center',
      gap: design.actionGap,
      width: '100%',
    },
    mediaIcon: {
      width: EMPTY_MEDIA_ICON_SIZE,
      height: EMPTY_MEDIA_ICON_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
    },
    title: {
      alignSelf: 'stretch',
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '500',
      textAlign: 'center',
    },
    description: {
      alignSelf: 'stretch',
      color: design.mutedForeground,
      fontSize: design.labelSize,
      textAlign: 'center',
    },
    content: {
      flexDirection: 'column',
      alignItems: 'center',
      gap: design.dialogGap,
      width: '100%',
    },
  })

  return looks
}

prepareLooks(describeLooks)
