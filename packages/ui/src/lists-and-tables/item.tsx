import type { ReactNode } from 'react'
import {
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Entrance, type EntrancePreset } from '../motion/entrance/entrance'
import { splitPlace } from '../motion/style-places'
import { Text } from '../words-and-labels/text/text'

type ItemVariant = 'default' | 'outline' | 'muted'

type ItemSize = 'md' | 'sm'

type ItemMediaVariant = 'default' | 'icon' | 'image'

type RowLook = Styles['rowDefault'] | Styles['rowOutline'] | Styles['rowMuted']

type RowSizeLook = Styles['sizeDefault'] | Styles['sizeSmall']

type MediaLook =
  Styles['mediaDefault'] | Styles['mediaIcon'] | Styles['mediaImage']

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
  const styles = useStyles(createStyles)

  return <View style={[styles.group, style]}>{children}</View>
}

export function ItemSeparator({ style }: ItemSeparatorProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.rule, style]} />
}

export function Item({
  children,
  variant = 'default',
  size = 'md',
  style,
  entrance,
}: ItemProps) {
  const styles = useStyles(createStyles)
  const chosenLook = pickRowLook(variant, styles)
  const chosenSize = pickRowSize(size, styles)

  const { place, look } = splitPlace(style, [
    styles.row,
    chosenLook,
    chosenSize,
  ])

  return (
    <Entrance preset={entrance} style={place}>
      <View style={look}>{children}</View>
    </Entrance>
  )
}

export function ItemMedia({
  children,
  variant = 'default',
  style,
}: ItemMediaProps) {
  const styles = useStyles(createStyles)
  const chosenLook = pickMediaLook(variant, styles)

  return <View style={[styles.media, chosenLook, style]}>{children}</View>
}

export function ItemContent({ children, style }: ItemContentProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.content, style]}>{children}</View>
}

export function ItemTitle({ children, style }: ItemTitleProps) {
  const styles = useStyles(createStyles)

  return <Text style={[styles.title, style]}>{children}</Text>
}

export function ItemDescription({ children, style }: ItemDescriptionProps) {
  const styles = useStyles(createStyles)

  return <Text style={[styles.description, style]}>{children}</Text>
}

export function ItemActions({ children, style }: ItemActionsProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.actions, style]}>{children}</View>
}

export function ItemHeader({ children, style }: ItemHeaderProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.band, style]}>{children}</View>
}

export function ItemFooter({ children, style }: ItemFooterProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.band, style]}>{children}</View>
}

// With less room than this, the actions wrap below instead of squeezing text.
const TEXT_COMFORT_WIDTH = 120

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    group: {
      flexDirection: 'column',
    },
    rule: {
      height: 1,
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
      borderWidth: 1,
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
      borderWidth: 1,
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

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickRowLook(variant: ItemVariant, styles: Styles): RowLook {
  switch (variant) {
    case 'default':
      return styles.rowDefault

    case 'outline':
      return styles.rowOutline

    case 'muted':
      return styles.rowMuted
  }
}

function pickRowSize(size: ItemSize, styles: Styles): RowSizeLook {
  switch (size) {
    case 'md':
      return styles.sizeDefault

    case 'sm':
      return styles.sizeSmall
  }
}

function pickMediaLook(variant: ItemMediaVariant, styles: Styles): MediaLook {
  switch (variant) {
    case 'default':
      return styles.mediaDefault

    case 'icon':
      return styles.mediaIcon

    case 'image':
      return styles.mediaImage
  }
}

prepareStyles(createStyles)
