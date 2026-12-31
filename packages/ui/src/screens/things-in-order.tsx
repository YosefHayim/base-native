import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { CopyButton } from '../buttons/copy-button/copy-button'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import type { CopyForApp } from '../device/copy-text'
import { Text } from '../words-and-labels/text/text'
import {
  type OrderTrackingWords,
  useTrackingWords,
} from './order-tracking-screen/words'

export interface TrackedThing {
  id: string
  title: string
  line?: string
  picture?: ReactNode
}

interface ThingsInOrderProps {
  orderNumber: string
  things?: readonly TrackedThing[]
  // A phone has no clipboard without a package, so the app copies.
  onCopy?: CopyForApp | undefined
  words?: Partial<OrderTrackingWords> | undefined
  style?: StyleProp<ViewStyle>
}

const NO_THINGS: readonly TrackedThing[] = []

// The order number to copy, and what is in the parcel.
export function ThingsInOrder({
  orderNumber,
  things = NO_THINGS,
  onCopy,
  words: passedWords,
  style,
}: ThingsInOrderProps) {
  const styles = useStyles(createStyles)
  const words = useTrackingWords(passedWords)

  return (
    <View style={[styles.part, style]}>
      <View style={styles.orderLine}>
        <Text accessibilityRole="header" style={styles.partTitle}>
          {words.order.replace('{number}', orderNumber)}
        </Text>
        <CopyButton
          words={{ copied: words.copied }}
          entrance="none"
          label={words.copyOrderNumber}
          size="sm"
          style={styles.copy}
          text={orderNumber}
          variant="icon"
          {...(onCopy != null && { onCopy })}
        />
      </View>

      {things.map(function showThing(thing) {
        return <Thing key={thing.id} thing={thing} />
      })}
    </View>
  )
}

function Thing({ thing }: { thing: TrackedThing }) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.thing}>
      {thing.picture != null && (
        <View style={styles.thingPicture}>{thing.picture}</View>
      )}
      <View style={styles.thingWords}>
        <Text style={styles.thingTitle}>{thing.title}</Text>
        {thing.line != null && (
          <Text style={styles.thingLine}>{thing.line}</Text>
        )}
      </View>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    part: {
      gap: 14,
    },
    orderLine: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    partTitle: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: 17,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      letterSpacing: -0.3,
      lineHeight: 24,
    },
    // The button has empty room at its side. Without it, the sign ends where
    // the lines end.
    copy: {
      marginEnd: -8,
    },
    thing: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    thingPicture: {
      width: 52,
      height: 52,
      overflow: 'hidden',
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
    },
    thingWords: {
      flex: 1,
      gap: 1,
    },
    thingTitle: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '500',
      lineHeight: 21,
    },
    thingLine: {
      color: design.mutedForeground,
      fontSize: 14,
      fontVariant: ['tabular-nums'],
      lineHeight: 20,
    },
  })

  return styles
}

prepareStyles(createStyles)
