import { useEffect, useRef } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { Text } from '../../words-and-labels/text/text'
import { RING_SIDE } from './ring'
import type { JobCounts } from './rules'

interface FinishedSealProps {
  onEnd: () => void
}

// The closed ring fills up, shows its check mark, and becomes the small count
// in the corner.
export function FinishedSeal({ onEnd }: FinishedSealProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const timeScale = useTimeScale()
  const isRightToLeft = useRightToLeft()
  const fill = useAnimatedValue(0)
  const check = useAnimatedValue(0)
  const leave = useAnimatedValue(0)
  const latestEnd = useRef(onEnd)

  useEffect(function rememberEnd() {
    latestEnd.current = onEnd
  })

  useEffect(
    function finish() {
      const finishing = Animated.sequence([
        // The ring closes first.
        Animated.delay(260 * timeScale),
        Animated.parallel([
          Animated.timing(fill, {
            toValue: 1,
            duration: 260 * timeScale,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: canUseNativeDriver(),
          }),
          Animated.timing(check, {
            toValue: 1,
            delay: 90 * timeScale,
            duration: 320 * timeScale,
            easing: Easing.out(Easing.back(2.4)),
            useNativeDriver: canUseNativeDriver(),
          }),
        ]),
        Animated.delay(620 * timeScale),
        Animated.timing(leave, {
          toValue: 1,
          duration: 300 * timeScale,
          easing: Easing.bezier(0.5, 0, 0.2, 1),
          useNativeDriver: canUseNativeDriver(),
        }),
      ])

      finishing.start(function tellEnd({ finished }) {
        if (finished) {
          latestEnd.current()
        }
      })

      return function stopFinishing() {
        finishing.stop()
      }
    },
    [check, fill, leave, timeScale],
  )

  let wayToCorner = CORNER_WAY

  if (isRightToLeft) {
    wayToCorner = -CORNER_WAY
  }

  return (
    <Animated.View
      style={[
        styles.seal,
        {
          transform: [
            {
              translateX: leave.interpolate({
                inputRange: [0, 1],
                outputRange: [0, wayToCorner],
              }),
            },
            {
              translateY: leave.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -CORNER_WAY],
              }),
            },
            {
              scale: Animated.multiply(
                fill,
                leave.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, PLATE_HEIGHT / RING_SIDE],
                }),
              ),
            },
          ],
        },
      ]}
    >
      <Animated.View style={{ transform: [{ scale: check }] }}>
        <CheckSign color={design.primaryForeground} side={24} thickness={2} />
      </Animated.View>
    </Animated.View>
  )
}

// What a glance has to know: what failed, or how many run, or how many are ready.
export function JobCountPlate({ counts }: { counts: JobCounts }) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  if (counts.failed > 0) {
    return (
      <View style={[styles.plate, styles.failedPlate]}>
        <Text style={[styles.count, styles.failedCount]}>{counts.failed}</Text>
      </View>
    )
  }

  if (counts.running > 1) {
    return (
      <View style={[styles.plate, styles.runningPlate]}>
        <Text style={[styles.count, styles.runningCount]}>
          {counts.running}
        </Text>
      </View>
    )
  }

  if (counts.running == 1 || counts.done == 0) {
    return null
  }

  return (
    <View style={[styles.plate, styles.donePlate]}>
      <CheckSign color={design.primaryForeground} side={11} thickness={2.4} />
      <Text style={[styles.count, styles.doneCount]}>{counts.done}</Text>
    </View>
  )
}

interface CheckSignProps {
  color: string
  side: number
  thickness: number
}

function CheckSign({ color, side, thickness }: CheckSignProps) {
  return (
    <Svg fill="none" height={side} viewBox="0 0 16 16" width={side}>
      <Path
        d="M3.2 8.4 6.4 11.6 12.8 4.4"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={thickness}
      />
    </Svg>
  )
}

const PLATE_HEIGHT = 18
const PLATE_OUTSIDE = 4

// From the middle of the ring to the middle of the plate.
const CORNER_WAY = RING_SIDE / 2 - PLATE_HEIGHT / 2 + PLATE_OUTSIDE

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    seal: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: RING_SIDE / 2,
      backgroundColor: design.primary,
    },
    // Held at its start, so a longer number grows away from the icon.
    plate: {
      position: 'absolute',
      top: -PLATE_OUTSIDE,
      start: RING_SIDE - PLATE_HEIGHT + PLATE_OUTSIDE,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
      minWidth: PLATE_HEIGHT,
      height: PLATE_HEIGHT,
      paddingHorizontal: 5,
      borderRadius: PLATE_HEIGHT / 2,
      // Cuts the plate out of the ring behind it.
      boxShadow: `0 0 0 2px ${design.background}`,
    },
    donePlate: {
      backgroundColor: design.primary,
    },
    runningPlate: {
      backgroundColor: design.foreground,
    },
    failedPlate: {
      backgroundColor: design.destructive,
    },
    count: {
      fontSize: 11,
      fontWeight: '600',
      lineHeight: PLATE_HEIGHT,
      textAlign: 'center',
      fontVariant: ['tabular-nums'],
    },
    doneCount: {
      color: design.primaryForeground,
    },
    runningCount: {
      color: design.background,
    },
    failedCount: {
      color: design.destructiveForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)
