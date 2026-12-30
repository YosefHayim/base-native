import { type Animated, StyleSheet, View } from 'react-native'

import { useLoadingClock } from './social-button-clock'
import { pickShownGlow, type ShownGlow } from './social-button-glow'
import {
  type BrandLights,
  type LoadingSceneProps,
  PlateCover,
} from './social-button-light'
import { LightRibbon } from './social-button-ribbon'

interface EdgeGlowProps {
  clock: Animated.Value
  width: number
  height: number
  radius: number
  lights: BrandLights
  shownGlow: ShownGlow
}

// One ribbon in the colors of the logo runs around the border.
export function EdgeEffect({
  width,
  height,
  radius,
  paint,
  glow,
}: LoadingSceneProps) {
  const clock = useLoadingClock({ milliseconds: 3600, stillAt: 0.3 })
  const shownGlow = pickShownGlow(glow, USUAL_GLOW)
  const ribbon = { clock, width, height, lights: paint.lights }

  return (
    <>
      {shownGlow != null && (
        <EdgeGlow {...ribbon} radius={radius} shownGlow={shownGlow} />
      )}

      <View
        style={[
          styles.rim,
          { borderRadius: radius, backgroundColor: paint.border },
        ]}
      >
        <LightRibbon {...ribbon} />
      </View>

      <PlateCover color={paint.plate} inset={RIM_WIDTH} radius={radius} />
    </>
  )
}

// The spread is a band around the button with a clean edge, and the blur fades
// out from there.
function EdgeGlow({
  clock,
  width,
  height,
  radius,
  lights,
  shownGlow,
}: EdgeGlowProps) {
  const { opacity, blur, spread } = shownGlow

  const ribbon = {
    clock,
    lights,
    width: width + spread * 2,
    height: height + spread * 2,
  }

  const place = {
    top: -spread,
    bottom: -spread,
    left: -spread,
    right: -spread,
    opacity,
  }

  const inset = measureCornerInset(blur, radius + spread)

  return (
    <View style={[styles.glow, place]}>
      {blur > 0 && (
        <View style={[styles.glow, { left: inset, top: inset }]}>
          <LightRibbon
            {...ribbon}
            height={ribbon.height - inset * 2}
            spread={blur + inset}
            width={ribbon.width - inset * 2}
          />
        </View>
      )}

      {spread > 0 && (
        <View style={[styles.rim, { borderRadius: radius + spread }]}>
          <LightRibbon {...ribbon} />
        </View>
      )}
    </View>
  )
}

// The light runs around square corners, and the button has round ones. A short
// light would stand loose beside them, so it starts a little further inside.
function measureCornerInset(blur: number, radius: number): number {
  const cornerGap = radius * (Math.SQRT2 - 1)

  return Math.max(0, cornerGap - blur)
}

const RIM_WIDTH = 2
const USUAL_GLOW: ShownGlow = { opacity: 0.4, blur: 13, spread: 0 }

const styles = StyleSheet.create({
  glow: {
    position: 'absolute',
  },
  rim: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
})
