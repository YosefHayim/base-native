import { useEffect } from 'react'
import { Animated, Easing } from 'react-native'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { MovingCircle } from '../../motion/moving-drawing'

export interface IntervalTimerArcProps {
  middle: number
  radius: number
  lineWidth: number
  color: string
  // From 0 to 1, and how long the line takes to get there.
  share: number
  milliseconds: number
}

export function IntervalTimerArc({
  middle,
  radius,
  lineWidth,
  color,
  share,
  milliseconds,
}: IntervalTimerArcProps) {
  const length = 2 * Math.PI * radius
  const shownShare = useAnimatedValue(share)

  useEffect(
    function moveToShare() {
      // The line of a drawing can't be moved outside JavaScript.
      const movement = Animated.timing(shownShare, {
        toValue: share,
        duration: milliseconds,
        easing: Easing.linear,
        useNativeDriver: false,
      })

      movement.start()
    },
    [milliseconds, share, shownShare],
  )

  const offset = shownShare.interpolate({
    inputRange: [0, 1],
    outputRange: [length, 0],
  })

  return (
    <MovingCircle
      cx={middle}
      cy={middle}
      fill="none"
      r={radius}
      stroke={color}
      strokeDasharray={[length, length]}
      strokeDashoffset={offset}
      strokeLinecap="round"
      strokeWidth={lineWidth}
    />
  )
}
