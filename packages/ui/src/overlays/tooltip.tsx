import type { ReactNode } from 'react'
import { StyleSheet, type TextStyle } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import {
  TooltipBubble,
  type TooltipContentProps,
  TooltipOpener,
  type TooltipProps,
  TooltipState,
  type TooltipTriggerProps,
} from './tooltip-parts'

export { TooltipProvider } from './tooltip-parts'

export function Tooltip(settings: TooltipProps) {
  const styles = useStyles(createStyles)

  return <TooltipState {...settings} rootStyle={styles.root} />
}

export function TooltipTrigger({
  children,
  style,
  ...settings
}: TooltipTriggerProps) {
  const styles = useStyles(createStyles)

  let face: ReactNode = (
    <TooltipWords style={styles.triggerWords}>{children}</TooltipWords>
  )

  // The control of the app goes in as it is, so that it gets the long press.
  if (settings.asChild) {
    face = children
  }

  return (
    <TooltipOpener {...settings} style={[styles.root, style]}>
      {face}
    </TooltipOpener>
  )
}

export function TooltipContent({ children, ...settings }: TooltipContentProps) {
  const styles = useStyles(createStyles)

  return (
    <TooltipBubble {...settings} cardStyle={styles.card}>
      <TooltipWords style={styles.tip}>{children}</TooltipWords>
    </TooltipBubble>
  )
}

function TooltipWords({
  children,
  style,
}: {
  children: ReactNode
  style: TextStyle
}) {
  if (typeof children == 'string') {
    return <Text style={style}>{children}</Text>
  }

  return children
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    root: {
      alignSelf: 'flex-start',
    },
    card: {
      borderRadius: design.radiusMedium,
      paddingHorizontal: design.fieldPaddingHorizontal,
      paddingVertical: design.captionGap,
    },
    tip: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    triggerWords: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return styles
}

prepareStyles(createStyles)
