import type { ReactNode } from 'react'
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

type ItemVariant = 'default' | 'outline' | 'muted'

type ItemSize = 'default' | 'sm'

type ItemMediaVariant = 'default' | 'icon' | 'image'

type RowLook =
  | (typeof looks)['rowDefault']
  | (typeof looks)['rowOutline']
  | (typeof looks)['rowMuted']

type RowSizeLook = (typeof looks)['sizeDefault'] | (typeof looks)['sizeSmall']

type MediaLook =
  | (typeof looks)['mediaDefault']
  | (typeof looks)['mediaIcon']
  | (typeof looks)['mediaImage']

interface ItemGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface ItemSeparatorProps {
  style?: StyleProp<ViewStyle>
}

interface ItemProps {
  children: ReactNode
  variant?: ItemVariant
  size?: ItemSize
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ItemMediaProps {
  children: ReactNode
  variant?: ItemMediaVariant
  style?: StyleProp<ViewStyle>
}

interface ItemContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface ItemTitleProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface ItemDescriptionProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface ItemActionsProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface ItemHeaderProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface ItemFooterProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function ItemGroup({ children, style }: ItemGroupProps) {
  return <View style={[looks.group, style]}>{children}</View>
}

export function ItemSeparator({ style }: ItemSeparatorProps) {
  return <View style={[looks.rule, style]} />
}

export function Item({
  children,
  variant = 'default',
  size = 'default',
  style,
  entrance = 'rise',
}: ItemProps) {
  const chosenLook = pickRowLook(variant)
  const chosenSize = pickRowSize(size)

  return (
    <Entrance preset={entrance}>
      <View style={[looks.row, chosenLook, chosenSize, style]}>{children}</View>
    </Entrance>
  )
}

export function ItemMedia({
  children,
  variant = 'default',
  style,
}: ItemMediaProps) {
  const chosenLook = pickMediaLook(variant)

  return <View style={[looks.media, chosenLook, style]}>{children}</View>
}

export function ItemContent({ children, style }: ItemContentProps) {
  return <View style={[looks.content, style]}>{children}</View>
}

export function ItemTitle({ children, style }: ItemTitleProps) {
  return <Text style={[looks.title, style]}>{children}</Text>
}

export function ItemDescription({ children, style }: ItemDescriptionProps) {
  return <Text style={[looks.description, style]}>{children}</Text>
}

export function ItemActions({ children, style }: ItemActionsProps) {
  return <View style={[looks.actions, style]}>{children}</View>
}

export function ItemHeader({ children, style }: ItemHeaderProps) {
  return <View style={[looks.band, style]}>{children}</View>
}

export function ItemFooter({ children, style }: ItemFooterProps) {
  return <View style={[looks.band, style]}>{children}</View>
}

const RULE_THICKNESS = 1
// With less room than this, the actions wrap below instead of squeezing text.
const TEXT_COMFORT_WIDTH = 120

const looks = StyleSheet.create({
  group: {
    flexDirection: 'column',
  },
  rule: {
    height: RULE_THICKNESS,
    alignSelf: 'stretch',
    backgroundColor: theme.border,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    borderRadius: theme.radiusMedium,
  },
  rowDefault: {
    backgroundColor: theme.transparent,
  },
  rowOutline: {
    borderWidth: RULE_THICKNESS,
    borderColor: theme.border,
  },
  rowMuted: {
    backgroundColor: theme.secondary,
  },
  sizeDefault: {
    gap: theme.dialogGap,
    padding: theme.dialogPadding,
  },
  sizeSmall: {
    gap: theme.actionGap,
    paddingHorizontal: theme.buttonPaddingHorizontal,
    paddingVertical: theme.fieldPaddingHorizontal,
  },
  media: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  mediaDefault: {
    backgroundColor: theme.transparent,
  },
  mediaIcon: {
    width: theme.controlHeightSmall,
    height: theme.controlHeightSmall,
    borderWidth: RULE_THICKNESS,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
  mediaImage: {
    width: theme.controlHeightLarge,
    height: theme.controlHeightLarge,
    overflow: 'hidden',
    borderRadius: theme.radiusMedium,
  },
  content: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: TEXT_COMFORT_WIDTH,
    flexDirection: 'column',
    gap: theme.captionGap,
  },
  title: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  description: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.actionGap,
  },
  band: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
})

function pickRowLook(variant: ItemVariant): RowLook {
  switch (variant) {
    case 'default':
      return looks.rowDefault

    case 'outline':
      return looks.rowOutline

    case 'muted':
      return looks.rowMuted
  }
}

function pickRowSize(size: ItemSize): RowSizeLook {
  switch (size) {
    case 'default':
      return looks.sizeDefault

    case 'sm':
      return looks.sizeSmall
  }
}

function pickMediaLook(variant: ItemMediaVariant): MediaLook {
  switch (variant) {
    case 'default':
      return looks.mediaDefault

    case 'icon':
      return looks.mediaIcon

    case 'image':
      return looks.mediaImage
  }
}
