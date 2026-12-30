import { useEffect } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { readPlateLook } from './moving-plate'
import type { ButtonPlate, PressMovementProps } from './press-movement'

// The button stands on an edge and sinks onto it, like the key of a keyboard.
// The edge hangs below the button's own place, so nothing around it moves.
export function Key({ children, ...press }: PressMovementProps) {
  const { plate, isPressed, isDisabled } = press
  const sink = useAnimatedValue(0)
  const timeScale = useTimeScale()

  useEffect(
    function followThePress() {
      let goal = 0

      if (isPressed) {
        goal = EDGE_DEPTH
      }

      const travel = Animated.timing(sink, {
        toValue: goal,
        duration: TRAVEL_MILLISECONDS * timeScale,
        useNativeDriver: canUseNativeDriver(),
      })

      travel.start()

      return function stopTravel() {
        travel.stop()
      }
    },
    [isPressed, sink, timeScale],
  )

  return (
    <View>
      {plate.hasPlate && isDisabled == false && <Edge plate={plate} />}
      <Animated.View
        style={[readPlateLook(press), { transform: [{ translateY: sink }] }]}
      >
        {children}
      </Animated.View>
    </View>
  )
}

// The side of the key: the plate's own color in shadow, or its outline.
function Edge({ plate }: { plate: ButtonPlate }) {
  return (
    <View
      aria-hidden={true}
      style={[
        styles.edge,
        {
          borderRadius: plate.corner,
          backgroundColor: plate.borderColor ?? plate.color,
        },
      ]}
    >
      {plate.borderColor == null && (
        <View style={[styles.shade, { borderRadius: plate.corner }]} />
      )}
    </View>
  )
}

const EDGE_DEPTH = 4
const TRAVEL_MILLISECONDS = 70

const styles = StyleSheet.create({
  edge: {
    position: 'absolute',
    top: EDGE_DEPTH,
    bottom: -EDGE_DEPTH,
    start: 0,
    end: 0,
  },
  shade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#000000',
    opacity: 0.35,
  },
})
