import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import {
  type PopoverContentProps,
  PopoverHeading,
  PopoverOpener,
  PopoverPanel,
  type PopoverProps,
  PopoverState,
  type PopoverTriggerProps,
  type PopoverWordsProps,
} from './popover-parts'

export { PopoverAnchor } from './popover-parts'

export function Popover({ children, style, ...settings }: PopoverProps) {
  const styles = useStyles(createStyles)

  return (
    <PopoverState {...settings}>
      <View style={[styles.root, style]}>{children}</View>
    </PopoverState>
  )
}

export function PopoverTrigger({ style, ...settings }: PopoverTriggerProps) {
  const styles = useStyles(createStyles)

  return <PopoverOpener {...settings} style={[styles.trigger, style]} />
}

export function PopoverContent({ style, ...settings }: PopoverContentProps) {
  const styles = useStyles(createStyles)

  return <PopoverPanel {...settings} style={[styles.card, style]} />
}

export function PopoverHeader({
  children,
  style,
}: {
  children: PopoverProps['children']
  style?: StyleProp<ViewStyle>
}) {
  const styles = useStyles(createStyles)

  return <View style={[styles.header, style]}>{children}</View>
}

export function PopoverTitle({ children, style }: PopoverWordsProps) {
  const styles = useStyles(createStyles)

  return (
    <PopoverHeading style={[styles.title, style]}>{children}</PopoverHeading>
  )
}

export function PopoverDescription({ children, style }: PopoverWordsProps) {
  const styles = useStyles(createStyles)

  return <Text style={[styles.description, style]}>{children}</Text>
}

const CARD_WIDTH = 288

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    root: {
      alignItems: 'flex-start',
      alignSelf: 'flex-start',
    },
    trigger: {
      alignSelf: 'flex-start',
    },
    card: {
      padding: design.dialogGap,
      width: CARD_WIDTH,
    },
    header: {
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
  })

  return styles
}

prepareStyles(createStyles)
