import { Animated, StyleSheet } from 'react-native'

import { followClock, useLoadingClock } from './social-button-clock'
import { pickShownGlow, type ShownGlow } from './social-button-glow'
import { type LoadingSceneProps, PlateCover } from './social-button-light'
import { wrapShare } from './social-button-path'
import { QuietEffect } from './social-button-quiet'

interface VoiceRingsProps extends LoadingSceneProps {
  shownGlow: ShownGlow
}

// The rings are made of light only. Without it the quiet effect plays, so the
// button still shows that it waits.
export function VoiceEffect(scene: LoadingSceneProps) {
  const shownGlow = pickShownGlow(scene.glow, USUAL_GLOW)

  if (shownGlow == null) {
    return <QuietEffect {...scene} />
  }

  return <VoiceRings {...scene} shownGlow={shownGlow} />
}

// Soft rings leave the button, as around someone who talks in a call.
function VoiceRings({
  width,
  height,
  radius,
  paint,
  shownGlow,
}: VoiceRingsProps) {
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

      return Math.min(1, place * 12) * (1 - place) * shownGlow.opacity
    }

    const ringLook = {
      borderRadius: radius,
      boxShadow: `0 0 ${shownGlow.blur}px ${shownGlow.spread}px ${color}`,
      opacity: followClock(clock, measureStrength),
      transform: [
        { scaleX: followClock(clock, measureWidth) },
        { scaleY: followClock(clock, measureHeight) },
      ],
    }

    return <Animated.View key={lag} style={[styles.ring, ringLook]} />
  }

  return (
    <>
      {RING_LAGS.map(showRing)}
      <PlateCover color={paint.border} inset={0} radius={radius} />
      <PlateCover color={paint.plate} inset={1} radius={radius} />
    </>
  )
}

const USUAL_GLOW: ShownGlow = { opacity: 0.75, blur: 7, spread: 1 }
const RING_REACH = 7

// Two words and a breath: uneven, as people talk.
const RING_LAGS = [0, 0.3]

const styles = StyleSheet.create({
  ring: {
    ...StyleSheet.absoluteFill,
  },
})
