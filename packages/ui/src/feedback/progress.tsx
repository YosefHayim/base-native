import { useLayoutEffect, useRef, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { keepBetween } from '../device/keep-between'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { Entrance, type EntrancePreset } from '../motion/entrance'

interface ProgressProps {
  // What a screen reader says. Nothing is shown.
  label?: string
  value: number | null
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function Progress({ label, value, style, entrance }: ProgressProps) {
  const styles = useStyles(createStyles)
  const timeScale = useTimeScale()
  const isRightToLeft = useRightToLeft()
  const clampedProgress = clampProgress(value)

  // Off the track until the width is known, so the first paint is empty.
  const offscreenFillShift = -10000
  const shift = useAnimatedValue(offscreenFillShift)
  const [trackWidth, setTrackWidth] = useState<number | null>(null)
  const hasSplashed = useRef(false)

  function handleTrackLayout(layoutEvent: LayoutChangeEvent) {
    const nextWidth = Math.round(layoutEvent.nativeEvent.layout.width)

    if (nextWidth == trackWidth) {
      return
    }

    setTrackWidth(nextWidth)
  }

  useLayoutEffect(
    function splashFill() {
      if (trackWidth == null) {
        return
      }

      const nextShift = readFillShift(
        trackWidth,
        clampedProgress,
        isRightToLeft,
      )

      if (hasSplashed.current == false) {
        const emptyShift = readFillShift(
          trackWidth,
          EMPTY_PROGRESS,
          isRightToLeft,
        )

        shift.setValue(emptyShift)
        hasSplashed.current = true
      }

      const splashMilliseconds = 200

      Animated.timing(shift, {
        toValue: nextShift,
        duration: splashMilliseconds * timeScale,
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [clampedProgress, isRightToLeft, shift, trackWidth, timeScale],
  )

  const shiftLook = { transform: [{ translateX: shift }] }

  return (
    <Entrance preset={entrance} style={[styles.track, style]}>
      <View
        accessibilityLabel={label}
        accessibilityRole="progressbar"
        aria-valuemin={EMPTY_PROGRESS}
        aria-valuemax={FULL_PROGRESS}
        aria-valuenow={clampedProgress}
        onLayout={handleTrackLayout}
        style={styles.measure}
      >
        <Animated.View style={[styles.fill, shiftLook]} />
      </View>
    </Entrance>
  )
}

const TRACK_HEIGHT = 8

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    track: {
      width: '100%',
      height: TRACK_HEIGHT,
      overflow: 'hidden',
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
    },
    // Fills the track, so a height or color from `style` still shows.
    measure: {
      width: '100%',
      height: '100%',
      overflow: 'hidden',
      borderRadius: design.radiusMedium,
    },
    fill: {
      width: '100%',
      height: '100%',
      borderRadius: design.radiusMedium,
      backgroundColor: design.primary,
    },
  })

  return styles
}

export function clampProgress(value: number | null): number {
  if (value == null) {
    return EMPTY_PROGRESS
  }

  return keepBetween(value, EMPTY_PROGRESS, FULL_PROGRESS)
}

export function readFillShift(
  trackWidth: number,
  clampedProgress: number,
  isRightToLeft = false,
): number {
  const remaining = FULL_PROGRESS - clampedProgress
  const isFull = remaining == 0

  if (isFull) {
    return 0
  }

  const emptyWidth = (trackWidth * remaining) / FULL_PROGRESS

  if (isRightToLeft) {
    return emptyWidth
  }

  return -emptyWidth
}

const EMPTY_PROGRESS = 0
const FULL_PROGRESS = 100

prepareStyles(createStyles)
