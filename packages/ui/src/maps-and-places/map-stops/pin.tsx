import { useEffect } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { Text } from '../../words-and-labels/text/text'

interface MapStopPinProps {
  number: number
  chosen?: boolean
}

// The same mark on the map and in the list, so the eye finds a stop in both.
export function MapStopPin({ number, chosen = false }: MapStopPinProps) {
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const growth = useAnimatedValue(Number(chosen))

  useEffect(
    function growWhenChosen() {
      if (isMotionReduced) {
        growth.setValue(Number(chosen))
        return
      }

      const grow = Animated.spring(growth, {
        toValue: Number(chosen),
        stiffness: 420,
        damping: 22,
        mass: 0.8,
        useNativeDriver: canUseNativeDriver(),
      })

      grow.start()
    },
    [chosen, growth, isMotionReduced],
  )

  const scale = growth.interpolate({
    inputRange: [0, 1],
    outputRange: [1, CHOSEN_SCALE],
  })

  return (
    <Animated.View
      style={[
        styles.pin,
        chosen && styles.chosenPin,
        { transform: [{ scale }] },
      ]}
    >
      <View style={[styles.face, chosen && styles.chosenFace]}>
        <Text style={[styles.number, chosen && styles.chosenNumber]}>
          {number}
        </Text>
      </View>
    </Animated.View>
  )
}

const PIN_SIDE = 28
const RIM = 2.5
const CHOSEN_SCALE = 1.14

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    pin: {
      width: PIN_SIDE,
      height: PIN_SIDE,
      padding: RIM,
      borderRadius: PIN_SIDE / 2,
      backgroundColor: design.background,
      boxShadow: '0 1px 4px rgba(0, 0, 0, 0.28)',
    },
    chosenPin: {
      boxShadow: '0 3px 10px rgba(0, 0, 0, 0.36)',
    },
    face: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: PIN_SIDE / 2,
      backgroundColor: design.secondary,
    },
    chosenFace: {
      backgroundColor: design.primary,
    },
    number: {
      color: design.foreground,
      fontSize: 12,
      fontWeight: '700',
      fontVariant: ['tabular-nums'],
    },
    chosenNumber: {
      color: design.primaryForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)
