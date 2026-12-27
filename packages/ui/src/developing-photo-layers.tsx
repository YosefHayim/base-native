import { useEffect, useId, useState } from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  Platform,
  StyleSheet,
  View,
} from 'react-native'
import Svg, {
  Defs,
  LinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'

import { GLOSS_PACE, GLOSS_REACH } from './developing-photo-time'
import { canUseNativeDriver } from './native-driver'
import { useReducedMotion } from './use-reduced-motion'

interface DevelopingLayersProps {
  // 0 while nothing has come up, 1 when the picture is finished.
  development: Animated.Value
}

interface GlossProps {
  sway: Animated.Value
}

// Lies over the picture and lets it through in the order of a real print: dark
// shapes first, then the light ones, and color with a warm cast at the end.
export function DevelopingLayers({ development }: DevelopingLayersProps) {
  const isMotionReduced = useReducedMotion()
  const edgeId = useId()

  const inTwoSteps = development.interpolate({
    inputRange: [0, 0.35, 0.5, 0.85, 1],
    outputRange: [0, 0, 0.5, 0.5, 1],
  })

  function fadeLayer(shares: number[], opacities: number[]) {
    if (isMotionReduced) {
      return inTwoSteps.interpolate({
        inputRange: shares,
        outputRange: opacities,
      })
    }

    return development.interpolate({
      inputRange: shares,
      outputRange: opacities,
    })
  }

  if (canMixColors == false) {
    const plainVeilOpacity = fadeLayer([0, 0.15, 1], [1, 0.94, 0])

    return (
      <Animated.View
        style={[looks.layer, looks.evenVeil, { opacity: plainVeilOpacity }]}
      />
    )
  }

  const greyOpacity = fadeLayer([0, 0.35, 0.95, 1], [1, 1, 0, 0])
  const warmOpacity = fadeLayer([0, 0.3, 0.6, 1], [0, 0, 0.8, 0])
  const lightVeilOpacity = fadeLayer([0, 0.35, 0.95, 1], [1, 1, 0, 0])
  const evenVeilOpacity = fadeLayer([0, 0.04, 0.5, 1], [1, 0.94, 0, 0])
  const edgeVeilOpacity = fadeLayer([0, 0.15, 0.7, 1], [1, 1, 0, 0])

  // Side by side with the picture: inside a view of their own the layers would
  // mix with each other and not with the picture.
  return (
    <>
      <Animated.View
        style={[looks.layer, looks.grey, { opacity: greyOpacity }]}
      />
      <Animated.View
        style={[looks.layer, looks.warm, { opacity: warmOpacity }]}
      />
      <Animated.View
        style={[looks.layer, looks.lightVeil, { opacity: lightVeilOpacity }]}
      />
      <Animated.View
        style={[looks.layer, looks.evenVeil, { opacity: evenVeilOpacity }]}
      />

      <Animated.View style={[looks.layer, { opacity: edgeVeilOpacity }]}>
        <Svg height="100%" width="100%">
          <Defs>
            <RadialGradient cx="56%" cy="44%" id={edgeId} r="72%">
              <Stop offset="0.25" stopColor={CHEMISTRY} stopOpacity={0} />
              <Stop offset="1" stopColor={CHEMISTRY} stopOpacity={0.95} />
            </RadialGradient>
          </Defs>
          <Rect fill={`url(#${edgeId})`} height="100%" width="100%" />
        </Svg>
      </Animated.View>
    </>
  )
}

// A soft light that wanders over the empty surface: something is on its way.
export function WaitingSurface() {
  const isMotionReduced = useReducedMotion()
  const lightId = useId()
  const [width, setWidth] = useState(0)
  const [wander] = useState(function createWander() {
    return new Animated.Value(0)
  })

  useEffect(
    function keepWandering() {
      if (isMotionReduced) {
        return
      }

      const wandering = Animated.loop(
        Animated.sequence([
          Animated.timing(wander, {
            toValue: 1,
            duration: WANDER_MILLISECONDS,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: canUseNativeDriver(),
          }),
          Animated.timing(wander, {
            toValue: 0,
            duration: WANDER_MILLISECONDS,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: canUseNativeDriver(),
          }),
        ]),
      )

      wandering.start()

      return function stopWandering() {
        wandering.stop()
      }
    },
    [isMotionReduced, wander],
  )

  function measureSurface({ nativeEvent }: LayoutChangeEvent) {
    setWidth(nativeEvent.layout.width)
  }

  // In points, because a phone can't move something by a share of its width.
  const wanderDistance = width * WANDER_SHARE
  const translateX = wander.interpolate({
    inputRange: [0, 1],
    outputRange: [-wanderDistance, wanderDistance],
  })

  return (
    <View
      onLayout={measureSurface}
      pointerEvents="none"
      style={[looks.layer, looks.evenVeil]}
    >
      <Animated.View style={[looks.layer, { transform: [{ translateX }] }]}>
        <Svg height="100%" width="100%">
          <Defs>
            <RadialGradient cx="50%" cy="46%" id={lightId} r="46%">
              <Stop offset="0" stopColor={LIGHT} stopOpacity={0.26} />
              <Stop offset="1" stopColor={LIGHT} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect fill={`url(#${lightId})`} height="100%" width="100%" />
        </Svg>
      </Animated.View>
    </View>
  )
}

// The light on the shiny surface stays in the room while the print moves.
export function Gloss({ sway }: GlossProps) {
  const lightId = useId()
  const translateX = Animated.multiply(sway, GLOSS_PACE)

  return (
    <View pointerEvents="none" style={looks.layer}>
      <Animated.View style={[looks.gloss, { transform: [{ translateX }] }]}>
        <Svg height="100%" width="100%">
          <Defs>
            <LinearGradient id={lightId} x1="0" x2="1" y1="0" y2="0.7">
              <Stop offset="0.24" stopColor={LIGHT} stopOpacity={0.16} />
              <Stop offset="0.46" stopColor={LIGHT} stopOpacity={0.05} />
              <Stop offset="0.462" stopColor={LIGHT} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect fill={`url(#${lightId})`} height="100%" width="100%" />
        </Svg>
      </Animated.View>
      <View style={[looks.layer, looks.innerEdge]} />
    </View>
  )
}

// The surface of an instant print is the same in a light and a dark app.
export const CHEMISTRY = '#8b978f'
const PALE_CHEMISTRY = '#a3ada4'
const LIGHT = '#ffffff'
const NO_COLOR = '#808080'
const WARM_CAST = '#ffd3a1'
const WANDER_MILLISECONDS = 2600
const WANDER_SHARE = 0.22

// Android mixes a layer with the picture under it from version 10 on. Before,
// the grey and warm layers would only cover it, so one veil fades instead.
const ANDROID_10 = 29
const canMixColors =
  Platform.OS != 'android' || Number(Platform.Version) >= ANDROID_10

const looks = StyleSheet.create({
  layer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
  },
  grey: {
    backgroundColor: NO_COLOR,
    mixBlendMode: 'saturation',
  },
  warm: {
    backgroundColor: WARM_CAST,
    mixBlendMode: 'multiply',
  },
  lightVeil: {
    backgroundColor: PALE_CHEMISTRY,
    mixBlendMode: 'darken',
  },
  evenVeil: {
    backgroundColor: CHEMISTRY,
  },
  gloss: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: -GLOSS_REACH,
    end: -GLOSS_REACH,
  },
  innerEdge: {
    boxShadow:
      'inset 0 1px 3px rgba(0, 0, 0, 0.28), inset 0 0 0 1px rgba(0, 0, 0, 0.1)',
  },
})
