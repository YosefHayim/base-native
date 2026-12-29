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
import { prepareLooks, useLooks } from '../design/design-provider'
import { useIsRightToLeft } from '../design/shared-direction'
import { canUseNativeDriver } from '../device/native-driver'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { Entrance, type EntrancePreset } from '../motion/entrance'

interface ProgressProps {
  // What a screen reader says. Nothing is shown.
  label?: string
  value: number | null
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function Progress({ label, value, style, entrance }: ProgressProps) {
  const looks = useLooks(describeLooks)
  const timeScale = useTimeScale()
  const isRightToLeft = useIsRightToLeft()
  const clampedProgress = clampProgress(value)

  function createShift() {
    // Off the track until the width is known, so the first paint is empty.
    const offscreenFillShift = -10000

    return new Animated.Value(offscreenFillShift)
  }

  const [shift] = useState(createShift)
  const [trackWidth, setTrackWidth] = useState<number | null>(null)
  const hasSplashed = useRef(false)

  function handleTrackLayout(layoutEvent: LayoutChangeEvent) {
    const nextWidth = Math.round(layoutEvent.nativeEvent.layout.width)
    const isSameWidth = nextWidth == trackWidth

    if (isSameWidth) {
      return
    }

    setTrackWidth(nextWidth)
  }

  useLayoutEffect(
    function splashFill() {
      const isTrackUnmeasured = trackWidth == null

      if (isTrackUnmeasured) {
        return
      }

      const nextShift = readFillShift(
        trackWidth,
        clampedProgress,
        isRightToLeft,
      )

      const isFirstSplash = hasSplashed.current == false

      if (isFirstSplash) {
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
    <Entrance preset={entrance} style={[looks.track, style]}>
      <View
        accessibilityLabel={label}
        accessibilityRole="progressbar"
        accessibilityValue={{
          min: EMPTY_PROGRESS,
          max: FULL_PROGRESS,
          now: clampedProgress,
        }}
        onLayout={handleTrackLayout}
        style={looks.measure}
      >
        <Animated.View style={[looks.fill, shiftLook]} />
      </View>
    </Entrance>
  )
}

const TRACK_HEIGHT = 8

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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

  return looks
}

export function clampProgress(value: number | null): number {
  const isMissing = value == null

  if (isMissing) {
    return EMPTY_PROGRESS
  }

  const isBelowEmpty = value < EMPTY_PROGRESS

  if (isBelowEmpty) {
    return EMPTY_PROGRESS
  }

  const isAboveFull = value > FULL_PROGRESS

  if (isAboveFull) {
    return FULL_PROGRESS
  }

  return value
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

prepareLooks(describeLooks)
