// How a progress bar moves and what a screen reader hears. How it looks is in
// progress.tsx.
import { useLayoutEffect, useRef, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'

import { keepBetween } from '../../device/keep-between'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'

interface ProgressBarProps {
  label?: string
  value: number | null
  style: StyleProp<ViewStyle>
  measureStyle: StyleProp<ViewStyle>
  fillStyle: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function ProgressBar({
  label,
  value,
  style,
  measureStyle,
  fillStyle,
  entrance,
}: ProgressBarProps) {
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
    <Entrance preset={entrance} style={style}>
      <View
        accessibilityLabel={label}
        accessibilityRole="progressbar"
        aria-valuemin={EMPTY_PROGRESS}
        aria-valuemax={FULL_PROGRESS}
        aria-valuenow={clampedProgress}
        onLayout={handleTrackLayout}
        style={measureStyle}
      >
        <Animated.View style={[fillStyle, shiftLook]} />
      </View>
    </Entrance>
  )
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
