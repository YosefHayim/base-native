import { StyleSheet, View } from 'react-native'

import { useLoadingClock } from './social-button-clock'
import { type LoadingSceneProps, PlateCover } from './social-button-light'
import { LightRibbon } from './social-button-ribbon'

// One ribbon in the colors of the logo runs around the border.
export function EdgeEffect({
  width,
  height,
  radius,
  paint,
}: LoadingSceneProps) {
  const clock = useLoadingClock({ milliseconds: 3600, stillAt: 0.3 })
  const ribbon = { clock, width, height, lights: paint.lights }

  return (
    <>
      <View style={looks.glow}>
        <LightRibbon {...ribbon} spread={GLOW_SPREAD} />
      </View>

      <View
        style={[
          looks.rim,
          { borderRadius: radius, backgroundColor: paint.border },
        ]}
      >
        <LightRibbon {...ribbon} />
      </View>

      <PlateCover color={paint.plate} inset={RIM_WIDTH} radius={radius} />
    </>
  )
}

const RIM_WIDTH = 2
const GLOW_SPREAD = 13

const looks = StyleSheet.create({
  glow: {
    ...StyleSheet.absoluteFill,
    opacity: 0.4,
  },
  rim: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
})
