import { useEffect } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import Svg, { Circle, Ellipse, Path } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion } from '../../hooks/use-reduced-motion'

interface LocationPickerPinProps {
  lifted: boolean
}

// Its tip stands exactly in the middle of the map. While the map moves it hangs
// above that spot, so the spot itself can be seen.
export function LocationPickerPin({ lifted }: LocationPickerPinProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isMotionReduced = useReducedMotion()
  const lift = useAnimatedValue(Number(lifted))

  useEffect(
    function liftOrLand() {
      if (isMotionReduced) {
        lift.setValue(Number(lifted))
        return
      }

      Animated.spring(lift, {
        toValue: Number(lifted),
        stiffness: 420,
        damping: pickDamping(lifted),
        mass: 0.9,
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [isMotionReduced, lift, lifted],
  )

  const rise = lift.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -LIFT_HEIGHT],
  })

  // The higher it hangs, the wider and fainter is what falls on the ground.
  const shadowScale = lift.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.7],
  })
  const shadowOpacity = lift.interpolate({
    inputRange: [0, 1],
    outputRange: [0.34, 0.16],
    extrapolate: 'clamp',
  })
  const spotOpacity = lift.interpolate({
    inputRange: [0.2, 0.8],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  })

  return (
    <View style={styles.tip}>
      <Animated.View
        style={[
          styles.shadow,
          { opacity: shadowOpacity, transform: [{ scale: shadowScale }] },
        ]}
      >
        <Svg height={SHADOW_HEIGHT} width={SHADOW_WIDTH}>
          <Ellipse
            cx={SHADOW_WIDTH / 2}
            cy={SHADOW_HEIGHT / 2}
            fill={SHADOW_COLOR}
            rx={SHADOW_WIDTH / 2}
            ry={SHADOW_HEIGHT / 2}
          />
        </Svg>
      </Animated.View>
      <Animated.View style={[styles.spot, { opacity: spotOpacity }]} />

      <Animated.View
        style={[styles.pin, { transform: [{ translateY: rise }] }]}
      >
        <Svg
          height={PIN_HEIGHT}
          viewBox={`0 0 ${PIN_WIDTH} ${PIN_HEIGHT}`}
          width={PIN_WIDTH}
        >
          <Path
            d={PIN_OUTLINE}
            fill={design.primary}
            stroke={design.background}
            strokeLinejoin="round"
            strokeWidth={2}
          />
          <Circle cx={23} cy={22} fill={design.primaryForeground} r={6.5} />
        </Svg>
      </Animated.View>
    </View>
  )
}

const PIN_WIDTH = 46
const PIN_HEIGHT = 58
const LIFT_HEIGHT = 14
const SHADOW_WIDTH = 20
const SHADOW_HEIGHT = 8
const SPOT_SIDE = 6

// A round head that runs into a point at the bottom.
const PIN_OUTLINE =
  'M23 57C21 50 14.5 45.5 9.5 38.500C5.500 33 4 27.500 4 22A19 19 0 0 1 42 22C42 27.500 40.500 33 36.500 38.500C31.500 45.500 25 50 23 57Z'

// It is picked up without a swing, and lands with a small one.
function pickDamping(lifted: boolean): number {
  if (lifted) {
    return 30
  }

  return 19
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    // Without a size, so everything hangs on the one spot.
    tip: {
      width: 0,
      height: 0,
    },
    pin: {
      position: 'absolute',
      left: -PIN_WIDTH / 2,
      top: 2 - PIN_HEIGHT,
      width: PIN_WIDTH,
      height: PIN_HEIGHT,
    },
    shadow: {
      position: 'absolute',
      left: -SHADOW_WIDTH / 2,
      top: -SHADOW_HEIGHT / 2,
      width: SHADOW_WIDTH,
      height: SHADOW_HEIGHT,
    },
    spot: {
      position: 'absolute',
      left: -SPOT_SIDE / 2,
      top: -SPOT_SIDE / 2,
      width: SPOT_SIDE,
      height: SPOT_SIDE,
      borderRadius: SPOT_SIDE / 2,
      backgroundColor: design.primary,
    },
  })

  return styles
}

const SHADOW_COLOR = '#000000'

prepareStyles(createStyles)
