// The thumb and the filled part when they travel to their place instead of
// jumping there.
import {
  Animated,
  type StyleProp,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native'

import { useMarkerStrength } from '../hooks/use-selection-motion'
import { useMarkerPose } from '../motion/moving-marker'
import {
  type MarkerGoal,
  readMarkerBox,
  readRestingGoal,
} from '../motion/moving-marker-shape'
import type { useSliderStretch } from './slider-stretch'
import { RANGE_END_PERCENT, type SliderOrientation } from './slider-values'

interface SlidingThumbProps extends ViewProps {
  isHeld: boolean
  orientation: SliderOrientation
  percent: number
  thumbSize: number
  trackLength: number
  stretchMove: ReturnType<ReturnType<typeof useSliderStretch>['placeThumb']>
}

interface SlidingRangeProps {
  endPercent: number
  isHeld: boolean
  orientation: SliderOrientation
  startPercent: number
  style: StyleProp<ViewStyle>
  thumbSize: number
  trackLength: number
}

interface ThumbGoal {
  percent: number
  trackLength: number
  thumbSize: number
  isHeld: boolean
}

interface SlidingThumbPlace {
  box: ReturnType<typeof readMarkerBox>
  orientation: SliderOrientation
  thumbSize: number
}

export function SlidingThumb({
  isHeld,
  orientation,
  percent,
  stretchMove,
  style,
  thumbSize,
  trackLength,
  ...thumb
}: SlidingThumbProps) {
  const strength = useMarkerStrength()
  const goal = readThumbGoal({ percent, trackLength, thumbSize, isHeld })
  const pose = useMarkerPose(goal)

  const box = readMarkerBox({ pose, thickness: thumbSize, strength })

  return (
    <Animated.View
      {...thumb}
      style={[
        style,
        writeThumbShadow(box.lift),
        placeSlidingThumb({ box, orientation, thumbSize }),
        { transform: stretchMove },
      ]}
    />
  )
}

// It ends in the middle of the thumbs, so it takes the very same way.
export function SlidingRange({
  endPercent,
  isHeld,
  orientation,
  startPercent,
  style,
  thumbSize,
  trackLength,
}: SlidingRangeProps) {
  const track = { trackLength, thumbSize, isHeld }
  const startGoal = readThumbGoal({ ...track, percent: startPercent })
  const endGoal = readThumbGoal({ ...track, percent: endPercent })

  const startPose = useMarkerPose(startGoal)
  const endPose = useMarkerPose(endGoal)

  const start = (startPose.left.at + startPose.right.at) / 2
  const end = (endPose.left.at + endPose.right.at) / 2
  const length = Math.max(end - start, 0)

  if (orientation == 'vertical') {
    return <View style={[style, { bottom: start, height: length }]} />
  }

  return <View style={[style, { start, width: length }]} />
}

function readThumbGoal({
  percent,
  trackLength,
  thumbSize,
  isHeld,
}: ThumbGoal): MarkerGoal {
  const center = (percent / RANGE_END_PERCENT) * trackLength

  return readRestingGoal(
    { left: center - thumbSize / 2, width: thumbSize },
    isHeld,
  )
}

function placeSlidingThumb({
  box,
  orientation,
  thumbSize,
}: SlidingThumbPlace): ViewStyle {
  const across = (thumbSize - box.height) / 2
  const borderRadius = box.height / 2

  if (orientation == 'vertical') {
    return {
      bottom: box.left,
      left: across,
      width: box.height,
      height: box.width,
      marginBottom: 0,
      borderRadius,
    }
  }

  return {
    start: box.left,
    top: across,
    width: box.width,
    height: box.height,
    marginStart: 0,
    borderRadius,
  }
}

function writeThumbShadow(lift: number): ViewStyle | null {
  if (lift == 0) {
    return null
  }

  const down = lift * 3
  const blur = lift * 10
  const strength = lift * 0.18

  return { boxShadow: `0 ${down}px ${blur}px rgba(0, 0, 0, ${strength})` }
}
