import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import {
  type HoverCardContentProps,
  HoverCardOpener,
  HoverCardPanel,
  type HoverCardProps,
  HoverCardState,
  type HoverCardTriggerProps,
} from './hover-card-parts'

export function HoverCard({
  openDelay = OPEN_DELAY,
  closeDelay = CLOSE_DELAY,
  children,
  style,
  ...settings
}: HoverCardProps) {
  const styles = useStyles(createStyles)

  return (
    <HoverCardState
      {...settings}
      openDelay={openDelay}
      closeDelay={closeDelay}
      style={[styles.root, style]}
    >
      <View style={styles.root}>{children}</View>
    </HoverCardState>
  )
}

export function HoverCardTrigger({
  style,
  ...settings
}: HoverCardTriggerProps) {
  const styles = useStyles(createStyles)

  return <HoverCardOpener {...settings} style={[styles.trigger, style]} />
}

export function HoverCardContent({
  style,
  ...settings
}: HoverCardContentProps) {
  const styles = useStyles(createStyles)

  return <HoverCardPanel {...settings} style={[styles.card, style]} />
}

// In milliseconds.
const OPEN_DELAY = 700
const CLOSE_DELAY = 300
const CARD_WIDTH = 256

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
      width: CARD_WIDTH,
      padding: design.dialogGap,
    },
  })

  return styles
}

prepareStyles(createStyles)
