import { useEffect } from 'react'
import { Animated, Easing, StyleSheet } from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion, useTimeScale } from '../../hooks/use-reduced-motion'

interface ScoredRingProps {
  // How wide the badge inside is.
  side: number
}

// Runs out from the badge of the team that just scored, once.
export function ScoredRing({ side }: ScoredRingProps) {
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const share = useAnimatedValue(0)

  useEffect(
    function runOut() {
      const run = Animated.timing(share, {
        toValue: 1,
        duration: RUN_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      run.start()

      return function stopRun() {
        run.stop()
      }
    },
    [share, timeScale],
  )

  if (isMotionReduced) {
    return null
  }

  const scale = share.interpolate({ inputRange: [0, 1], outputRange: [1, 1.6] })
  const opacity = share.interpolate({ inputRange: [0, 1], outputRange: [1, 0] })

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.ring,
        {
          width: side,
          height: side,
          borderRadius: side / 2,
          opacity,
          transform: [{ scale }],
        },
      ]}
    />
  )
}

const RUN_MILLISECONDS = 900

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    ring: {
      position: 'absolute',
      top: 0,
      start: 0,
      borderWidth: 3,
      borderColor: design.primaryInk,
    },
  })

  return styles
}

prepareStyles(createStyles)
