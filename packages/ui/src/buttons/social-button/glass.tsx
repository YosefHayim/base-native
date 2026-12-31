import { Animated, StyleSheet, View } from 'react-native'

import { followClock, useLoadingClock } from './social-button-clock'
import {
  LightBand,
  type LightStop,
  type LoadingSceneProps,
  PlateCover,
} from './social-button-light'
import { easeShare, measurePassed, wrapShare } from './social-button-path'

// Light bends through the plate, as if polished glass were slowly turned.
export function GlassEffect({
  width,
  height,
  radius,
  paint,
}: LoadingSceneProps) {
  const clock = useLoadingClock({ milliseconds: 3400, stillAt: 0.42 })
  const bandWidth = Math.max(height * 3, width * 0.7)
  const bandStart = -bandWidth - height * 0.25
  const bandEnd = width + height * 0.25

  function placeLight(share: number) {
    const passed = turnGlass(measurePassed({ share, from: 0, to: 0.95 }))

    return bandStart + (bandEnd - bandStart) * passed
  }

  // The light inside arrives a little later than on the rim, like in real glass.
  function placeInnerLight(share: number) {
    const passed = turnGlass(measurePassed({ share, from: 0.05, to: 1 }))

    return bandStart + (bandEnd - bandStart) * passed
  }

  // Leaves in the middle and comes back at the seam, so there is always light.
  function placeReturningLight(share: number) {
    return bandEnd - (bandEnd - bandStart) * wrapShare(share + 0.5)
  }

  function showBand(
    place: (share: number) => number,
    stops: readonly LightStop[],
  ) {
    const bandLook = {
      transform: [
        { translateX: followClock(clock, place) },
        { skewX: '-24deg' },
      ],
    }

    return (
      <Animated.View style={[styles.band, bandLook]}>
        <LightBand
          color={paint.ink}
          height={height}
          stops={stops}
          width={bandWidth}
        />
      </Animated.View>
    )
  }

  return (
    <View
      style={[
        styles.plate,
        { borderRadius: radius, backgroundColor: paint.plate },
      ]}
    >
      <View style={[styles.restingRim, { backgroundColor: paint.ink }]} />
      {showBand(placeLight, RIM_LIGHT)}
      <PlateCover color={paint.plate} inset={1} radius={radius} />

      <View style={[styles.inside, { borderRadius: Math.max(0, radius - 1) }]}>
        {showBand(placeReturningLight, FAINT_LIGHT)}
        {showBand(placeInnerLight, INNER_LIGHT)}
      </View>
    </View>
  )
}

// Quick while nothing shines yet, slow while the light is on the words.
function turnGlass(share: number): number {
  const eased = easeShare(share)

  return share + (share - eased) * 0.7
}

const RIM_LIGHT: readonly LightStop[] = [
  { at: 0, strength: 0 },
  { at: 0.35, strength: 0.25 },
  { at: 0.55, strength: 0.6 },
  { at: 0.75, strength: 0.25 },
  { at: 1, strength: 0 },
]

// A wide body of light with a thin bright line on one side.
const INNER_LIGHT: readonly LightStop[] = [
  { at: 0, strength: 0 },
  { at: 0.3, strength: 0.07 },
  { at: 0.56, strength: 0.2 },
  { at: 0.61, strength: 0.32 },
  { at: 0.64, strength: 0.1 },
  { at: 0.8, strength: 0.04 },
  { at: 1, strength: 0 },
]

const FAINT_LIGHT: readonly LightStop[] = [
  { at: 0, strength: 0 },
  { at: 0.5, strength: 0.09 },
  { at: 1, strength: 0 },
]

const styles = StyleSheet.create({
  plate: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  restingRim: {
    ...StyleSheet.absoluteFill,
    opacity: 0.22,
  },
  inside: {
    position: 'absolute',
    top: 1,
    bottom: 1,
    start: 1,
    end: 1,
    overflow: 'hidden',
  },
  band: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
})
