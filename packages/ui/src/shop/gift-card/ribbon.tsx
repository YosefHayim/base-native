import { useEffect } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'
import Svg, { Path, Rect } from 'react-native-svg'

import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion, useTimeScale } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'

interface GiftCardRibbonProps {
  openness: Animated.Value
}

// From 0, tied, to 1, open. With less motion the ribbon is simply gone.
export function useGiftCardOpenness(isOpen: boolean): Animated.Value {
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const openness = useAnimatedValue(Number(isOpen))

  useEffect(
    function untieOrTie() {
      if (isMotionReduced) {
        openness.setValue(Number(isOpen))
        return
      }

      const untying = Animated.timing(openness, {
        toValue: Number(isOpen),
        duration: UNTIE_MILLISECONDS * timeScale,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      untying.start()

      return function stopUntying() {
        untying.stop()
      }
    },
    [isMotionReduced, isOpen, openness, timeScale],
  )

  return openness
}

// First the bow comes loose, then the two bands are pulled off the card.
export function GiftCardRibbon({ openness }: GiftCardRibbonProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  let pulledTo = PULLED_DISTANCE

  if (isRightToLeft) {
    pulledTo = -PULLED_DISTANCE
  }

  const lyingLook = {
    transform: [
      {
        translateX: openness.interpolate({
          inputRange: [0, 0.35, 1],
          outputRange: [0, 0, pulledTo],
        }),
      },
    ],
  }

  const standingLook = {
    transform: [
      {
        translateY: openness.interpolate({
          inputRange: [0, 0.35, 1],
          outputRange: [0, 0, PULLED_DISTANCE],
        }),
      },
    ],
  }

  const bowLook = {
    opacity: openness.interpolate({
      inputRange: [0, 0.25, 0.45],
      outputRange: [1, 1, 0],
      extrapolate: 'clamp',
    }),
    transform: [
      {
        scaleX: openness.interpolate({
          inputRange: [0, 0.45, 1],
          outputRange: [1, 0.3, 0.3],
        }),
      },
      {
        scaleY: openness.interpolate({
          inputRange: [0, 0.45, 1],
          outputRange: [1, 1.25, 1.25],
        }),
      },
    ],
  }

  return (
    <View aria-hidden style={styles.whole}>
      <Animated.View style={[styles.standing, standingLook]} />
      <Animated.View style={[styles.lying, lyingLook]} />
      <Animated.View style={[styles.bow, bowLook]}>
        <Svg height={BOW_HEIGHT} viewBox="0 0 96 72" width={BOW_WIDTH}>
          {BOW_SHAPES.map(function drawShape(shape) {
            return (
              <Path
                key={shape}
                d={shape}
                fill={design.primaryForeground}
                stroke={design.primary}
                strokeLinejoin="round"
                strokeWidth={1.5}
              />
            )
          })}
          <Path
            d="M38 31C30 27 23 25 16 25M58 31C66 27 73 25 80 25"
            fill="none"
            stroke={design.primary}
            strokeLinecap="round"
            strokeWidth={1.5}
          />
          <Rect
            fill={design.primaryForeground}
            height={16}
            rx={5}
            stroke={design.primary}
            strokeWidth={1.5}
            width={18}
            x={39}
            y={24}
          />
        </Svg>
      </Animated.View>
    </View>
  )
}

// Two tails under two loops. The knot covers where they meet.
const BOW_SHAPES = [
  'M42 36L24 64L33 62L38 69L52 38Z',
  'M54 36L72 64L63 62L58 69L44 38Z',
  'M46 32C34 10 8 4 5 19C2 34 28 42 46 32Z',
  'M50 32C62 10 88 4 91 19C94 34 68 42 50 32Z',
]

const UNTIE_MILLISECONDS = 900
const PULLED_DISTANCE = 720
const BAND_WIDTH = 16
const BOW_WIDTH = 96
const BOW_HEIGHT = 72
// The middle of the knot, where the two bands cross.
const KNOT_FROM_START = 76
const KNOT_FROM_TOP = 64
const KNOT_IN_BOW = 32

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    whole: {
      ...StyleSheet.absoluteFill,
      overflow: 'hidden',
      pointerEvents: 'none',
    },
    standing: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: KNOT_FROM_START - BAND_WIDTH / 2,
      width: BAND_WIDTH,
      backgroundColor: design.primaryForeground,
    },
    lying: {
      position: 'absolute',
      top: KNOT_FROM_TOP - BAND_WIDTH / 2,
      start: 0,
      end: 0,
      height: BAND_WIDTH,
      backgroundColor: design.primaryForeground,
    },
    bow: {
      position: 'absolute',
      top: KNOT_FROM_TOP - KNOT_IN_BOW,
      start: KNOT_FROM_START - BOW_WIDTH / 2,
      width: BOW_WIDTH,
      height: BOW_HEIGHT,
    },
  })

  return styles
}

prepareStyles(createStyles)
