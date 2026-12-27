import { Animated, StyleSheet } from 'react-native'

import { followClock, useLoadingClock } from './social-button-clock'
import { type LoadingSceneProps, PlateCover } from './social-button-light'
import { wrapShare } from './social-button-path'

// Soft rings leave the button, as around someone who talks in a call.
export function VoiceEffect({
  width,
  height,
  radius,
  paint,
}: LoadingSceneProps) {
  const clock = useLoadingClock({ milliseconds: 3600, stillAt: 0.15 })
  const [color] = paint.lights

  function showRing(lag: number) {
    function measureGrowth(share: number) {
      const place = wrapShare(share + lag)

      return 1 - (1 - place) * (1 - place)
    }

    function measureWidth(share: number) {
      return 1 + (measureGrowth(share) * RING_REACH * 2) / width
    }

    function measureHeight(share: number) {
      return 1 + (measureGrowth(share) * RING_REACH * 2) / height
    }

    function measureStrength(share: number) {
      const place = wrapShare(share + lag)

      return Math.min(1, place * 12) * (1 - place) * 0.75
    }

    const ringLook = {
      borderRadius: radius,
      boxShadow: `0 0 7px 1px ${color}`,
      opacity: followClock(clock, measureStrength),
      transform: [
        { scaleX: followClock(clock, measureWidth) },
        { scaleY: followClock(clock, measureHeight) },
      ],
    }

    return <Animated.View key={lag} style={[looks.ring, ringLook]} />
  }

  return (
    <>
      {RING_LAGS.map(showRing)}
      <PlateCover color={paint.border} inset={0} radius={radius} />
      <PlateCover color={paint.plate} inset={1} radius={radius} />
    </>
  )
}

const RING_REACH = 7

// Two words and a breath: uneven, as people talk.
const RING_LAGS = [0, 0.3]

const looks = StyleSheet.create({
  ring: {
    ...StyleSheet.absoluteFill,
  },
})
