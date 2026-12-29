import type { ReactNode } from 'react'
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

type ItemVariant = 'default' | 'outline' | 'muted'

type ItemSize = 'md' | 'sm'

type ItemMediaVariant = 'default' | 'icon' | 'image'

type RowLook = Looks['rowDefault'] | Looks['rowOutline'] | Looks['rowMuted']

type RowSizeLook = Looks['sizeDefault'] | Looks['sizeSmall']

type MediaLook =
  Looks['mediaDefault'] | Looks['mediaIcon'] | Looks['mediaImage']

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
  const looks = useLooks(describeLooks)

  return <View style={[looks.group, style]}>{children}</View>
}

export function ItemSeparator({ style }: ItemSeparatorProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.rule, style]} />
}

export function Item({
  children,
  variant = 'default',
  size = 'md',
  style,
  entrance,
}: ItemProps) {
  const looks = useLooks(describeLooks)
  const chosenLook = pickRowLook(variant, looks)
  const chosenSize = pickRowSize(size, looks)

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
  const looks = useLooks(describeLooks)
  const chosenLook = pickMediaLook(variant, looks)

  return <View style={[looks.media, chosenLook, style]}>{children}</View>
}

export function ItemContent({ children, style }: ItemContentProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.content, style]}>{children}</View>
}

export function ItemTitle({ children, style }: ItemTitleProps) {
  const looks = useLooks(describeLooks)

  return <Text style={[looks.title, style]}>{children}</Text>
}

export function ItemDescription({ children, style }: ItemDescriptionProps) {
  const looks = useLooks(describeLooks)

  return <Text style={[looks.description, style]}>{children}</Text>
}

export function ItemActions({ children, style }: ItemActionsProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.actions, style]}>{children}</View>
}

export function ItemHeader({ children, style }: ItemHeaderProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.band, style]}>{children}</View>
}

export function ItemFooter({ children, style }: ItemFooterProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.band, style]}>{children}</View>
}

const RULE_THICKNESS = 1
// With less room than this, the actions wrap below instead of squeezing text.
const TEXT_COMFORT_WIDTH = 120

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    group: {
      flexDirection: 'column',
    },
    rule: {
      height: RULE_THICKNESS,
      alignSelf: 'stretch',
      backgroundColor: design.border,
    },
    row: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      borderRadius: design.radiusMedium,
    },
    rowDefault: {
      backgroundColor: design.transparent,
    },
    rowOutline: {
      borderWidth: RULE_THICKNESS,
      borderColor: design.border,
    },
    rowMuted: {
      backgroundColor: design.secondary,
    },
    sizeDefault: {
      gap: design.dialogGap,
      padding: design.dialogPadding,
    },
    sizeSmall: {
      gap: design.actionGap,
      paddingHorizontal: design.buttonPaddingHorizontal,
      paddingVertical: design.fieldPaddingHorizontal,
    },
    media: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    mediaDefault: {
      backgroundColor: design.transparent,
    },
    mediaIcon: {
      width: design.controlHeightSmall,
      height: design.controlHeightSmall,
      borderWidth: RULE_THICKNESS,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
    },
    mediaImage: {
      width: design.controlHeightLarge,
      height: design.controlHeightLarge,
      overflow: 'hidden',
      borderRadius: design.radiusMedium,
    },
    content: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: TEXT_COMFORT_WIDTH,
      flexDirection: 'column',
      gap: design.captionGap,
    },
    title: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    // On a phone a row wraps only when a second child may shrink as well.
    actions: {
      flexShrink: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    band: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      width: '100%',
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickRowLook(variant: ItemVariant, looks: Looks): RowLook {
  switch (variant) {
    case 'default':
      return looks.rowDefault

    case 'outline':
      return looks.rowOutline

    case 'muted':
      return looks.rowMuted
  }
}

function pickRowSize(size: ItemSize, looks: Looks): RowSizeLook {
  switch (size) {
    case 'md':
      return looks.sizeDefault

    case 'sm':
      return looks.sizeSmall
  }
}

function pickMediaLook(variant: ItemMediaVariant, looks: Looks): MediaLook {
  switch (variant) {
    case 'default':
      return looks.mediaDefault

    case 'icon':
      return looks.mediaIcon

    case 'image':
      return looks.mediaImage
  }
}

prepareLooks(describeLooks)
