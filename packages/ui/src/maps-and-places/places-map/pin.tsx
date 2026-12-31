import { useEffect } from 'react'
import { Animated, Pressable, StyleSheet, View } from 'react-native'

import type { Design } from '../../design/design/design'
import { TOUCH_SIDE } from '../../design/design/design'
import {
  prepareStyles,
  useLanguage,
  useStyles,
} from '../../design/design-provider'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { Text } from '../../words-and-labels/text/text'
import type { PlacesGroup } from './groups'

interface PlacesMapPinProps {
  group: PlacesGroup
  // The point on the map that it stands on.
  left: number
  top: number
  // Keeps its size while the map under it grows.
  stretch: Animated.Value
  chosen: boolean
  // A screen reader leaves out what waits beyond the edge.
  isInView: boolean
  label: string
  onPress: (group: PlacesGroup) => void
}

// One place is a pin with its tip on the spot. Several are a stack of plates
// with their number.
export function PlacesMapPin({
  group,
  left,
  top,
  stretch,
  chosen,
  isInView,
  label,
  onPress,
}: PlacesMapPinProps) {
  const styles = useStyles(createStyles)
  const { locale } = useLanguage()
  const arrival = useArrival()

  const isAlone = group.places.length == 1
  const shownCount = group.places.length.toLocaleString(locale)

  function handlePress() {
    onPress(group)
  }

  return (
    <Animated.View
      aria-hidden={isInView == false}
      style={[
        styles.spot,
        chosen && styles.chosenSpot,
        { left, top, transform: [{ scale: stretch }] },
      ]}
    >
      <Animated.View style={{ opacity: arrival }}>
        <Pressable
          accessibilityLabel={label}
          accessibilityRole="button"
          aria-selected={chosen}
          onPress={handlePress}
          style={[styles.touch, isAlone && styles.touchOnPin]}
          // The list of places is the way for the keys, not a hundred stops.
          tabIndex={-1}
        >
          {isAlone && (
            <View style={[styles.drop, chosen && styles.chosenDrop]}>
              <View style={[styles.eye, chosen && styles.chosenEye]} />
            </View>
          )}

          {isAlone == false && (
            <View>
              <View style={[styles.plate, styles.lowestPlate]} />
              <View style={[styles.plate, styles.middlePlate]} />
              <View style={styles.topPlate}>
                <Text numberOfLines={1} style={styles.count}>
                  {shownCount}
                </Text>
              </View>
            </View>
          )}
        </Pressable>
      </Animated.View>
    </Animated.View>
  )
}

// A group that opens lets its pins fade in, instead of changing in one blink.
function useArrival() {
  const timeScale = useTimeScale()
  const arrival = useAnimatedValue(ARRIVAL_START)

  useEffect(
    function arrive() {
      const fading = Animated.timing(arrival, {
        toValue: 1,
        duration: ARRIVAL_MILLISECONDS * timeScale,
        useNativeDriver: false,
      })

      fading.start()

      return function stopArriving() {
        fading.stop()
      }
    },
    [arrival, timeScale],
  )

  return arrival
}

const ARRIVAL_START = 0.2
const ARRIVAL_MILLISECONDS = 180

const DROP_SIDE = 24
const EYE_SIDE = 8
const PLATE_HEIGHT = 34
const PLATE_STEP = 3

// A square stands on its corner, so its tip is half a diagonal below its middle.
const DROP_HEIGHT = DROP_SIDE * Math.SQRT1_2

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    // Without a size, so everything hangs on the one spot and grows around it.
    spot: {
      position: 'absolute',
      width: 0,
      height: 0,
    },
    chosenSpot: {
      zIndex: 1,
    },
    touch: {
      position: 'absolute',
      left: -TOUCH_SIDE / 2,
      top: -TOUCH_SIDE / 2,
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    touchOnPin: {
      top: -TOUCH_SIDE / 2 - DROP_HEIGHT,
    },
    drop: {
      width: DROP_SIDE,
      height: DROP_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: design.background,
      borderRadius: DROP_SIDE / 2,
      borderBottomRightRadius: 0,
      backgroundColor: design.primary,
      boxShadow: '1px 1px 4px rgba(0, 0, 0, 0.3)',
      transform: [{ rotate: '45deg' }],
    },
    // It grows up from its tip, which stays on the spot.
    chosenDrop: {
      transform: [
        { translateY: -DROP_HEIGHT * (CHOSEN_SCALE - 1) },
        { rotate: '45deg' },
        { scale: CHOSEN_SCALE },
      ],
    },
    eye: {
      width: EYE_SIDE,
      height: EYE_SIDE,
      borderRadius: EYE_SIDE / 2,
      backgroundColor: design.primaryForeground,
    },
    chosenEye: {
      transform: [{ scale: 1.25 }],
    },
    plate: {
      position: 'absolute',
      left: 0,
      right: 0,
      height: PLATE_HEIGHT,
      borderWidth: 1.5,
      borderColor: design.background,
      borderRadius: PLATE_HEIGHT / 2,
      backgroundColor: design.primary,
    },
    lowestPlate: {
      top: PLATE_STEP * 2,
      boxShadow: '0 1px 5px rgba(0, 0, 0, 0.3)',
      transform: [{ scaleX: 0.8 }],
    },
    middlePlate: {
      top: PLATE_STEP,
      transform: [{ scaleX: 0.9 }],
    },
    topPlate: {
      minWidth: PLATE_HEIGHT,
      height: PLATE_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 7,
      borderWidth: 1.5,
      borderColor: design.background,
      borderRadius: PLATE_HEIGHT / 2,
      backgroundColor: design.primary,
    },
    count: {
      color: design.primaryForeground,
      fontSize: 13,
      fontWeight: '700',
      fontVariant: ['tabular-nums'],
    },
  })

  return styles
}

const CHOSEN_SCALE = 1.5

prepareStyles(createStyles)
