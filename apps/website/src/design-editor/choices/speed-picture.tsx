import { Animated, StyleSheet, View } from 'react-native'
import type { MotionSpeed } from 'touchmade/design'
import { readTimeScale } from 'touchmade/use-reduced-motion'

import { docsColors } from '@/docs/theme/docs-colors'

import type { PaintedPictureProps } from './choice-tile'
import { useReplay } from './use-replay'

interface SpeedPictureProps extends PaintedPictureProps {
  speed: MotionSpeed
}

const TRIP_MILLISECONDS = 650
const TRIP_LENGTH = 32

// Where the dot was a moment ago: far apart when it is quick.
const tracesOfTrip: Record<MotionSpeed, readonly number[]> = {
  calm: [0, 6, 12, 18, 24],
  normal: [0, 11, 22],
  quick: [0, 17],
  off: [],
}

// The same trip in every speed. Off is there at once.
export function SpeedPicture({
  speed,
  paint,
  playCount,
  isPlaying,
}: SpeedPictureProps) {
  const tripTime = TRIP_MILLISECONDS * readTimeScale(speed)
  const progress = useReplay(playCount, tripTime)
  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, TRIP_LENGTH],
  })
  const paintLook = { backgroundColor: paint }

  return (
    <View style={styles.trip}>
      {isPlaying && <View style={styles.way} />}
      {isPlaying == false &&
        tracesOfTrip[speed].map(function showTrace(left) {
          return (
            <View
              key={left}
              style={[styles.traveller, styles.trace, paintLook, { left }]}
            />
          )
        })}
      <Animated.View
        style={[styles.traveller, paintLook, { transform: [{ translateX }] }]}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  trip: {
    width: TRIP_LENGTH + 10,
    height: 10,
    justifyContent: 'center',
  },
  way: {
    height: 2,
    borderRadius: 1,
    backgroundColor: docsColors.hairline,
  },
  traveller: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  trace: {
    opacity: 0.2,
  },
})
