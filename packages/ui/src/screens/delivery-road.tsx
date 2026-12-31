import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import type { IconName } from '../icons/icon/icon'
import { CrossFade } from '../motion/cross-fade'
import { Text } from '../words-and-labels/text/text'
import { OrderRoad } from './order-tracking-road'
import {
  type OrderTrackingWords,
  useTrackingWords,
} from './order-tracking-screen/words'
import {
  findCurrentPlace,
  isDelivered,
  readRoadShare,
  type TrackingStop,
} from './order-tracking-stops'

interface DeliveryRoadProps {
  // From the first to the door. The last one means it is delivered.
  stops: readonly TrackingStop[]
  currentStopId: string
  words?: Partial<OrderTrackingWords> | undefined
  style?: StyleProp<ViewStyle>
}

// Where the parcel is: the road to the door, and the name of its stop.
export function DeliveryRoad({
  stops,
  currentStopId,
  words: passedWords,
  style,
}: DeliveryRoadProps) {
  const styles = useStyles(createStyles)
  const words = useTrackingWords(passedWords)
  const trackedStops = { stops, currentStopId }
  const currentPlace = findCurrentPlace(trackedStops)
  const currentStop = stops.find(function isCurrent(stop) {
    return stop.id == currentStopId
  })

  if (currentStop == null || currentPlace == null) {
    return (
      <View style={style}>
        <Text style={styles.stopTitle}>{words.placeUnknown}</Text>
      </View>
    )
  }

  const wasDelivered = isDelivered(trackedStops)
  let sign: IconName = currentStop.sign ?? 'car'

  if (wasDelivered) {
    sign = currentStop.sign ?? 'home'
  }

  const stopIds = stops.map(function readId(stop) {
    return stop.id
  })
  const stopNumber = String(currentPlace + 1)
  const stopTotal = String(stops.length)

  return (
    <View style={[styles.way, style]}>
      <OrderRoad
        isDelivered={wasDelivered}
        label={words.place
          .replace('{stop}', currentStop.title)
          .replace('{number}', stopNumber)
          .replace('{count}', stopTotal)}
        share={readRoadShare(trackedStops)}
        sign={sign}
        stopIds={stopIds}
      />

      <CrossFade name={currentStop.id}>
        <View style={styles.now}>
          <Text style={styles.stopTitle}>{currentStop.title}</Text>
          <Text style={styles.stopCount}>
            {words.stopCount
              .replace('{number}', stopNumber)
              .replace('{count}', stopTotal)}
          </Text>
        </View>
      </CrossFade>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    way: {
      gap: 14,
    },
    now: {
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      gap: 12,
    },
    stopTitle: {
      color: design.foreground,
      fontSize: 16,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 22,
    },
    stopCount: {
      color: design.mutedForeground,
      fontSize: 14,
      fontVariant: ['tabular-nums'],
      lineHeight: 20,
    },
  })

  return styles
}

prepareStyles(createStyles)
