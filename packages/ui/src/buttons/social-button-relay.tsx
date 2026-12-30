import { Animated, StyleSheet, View } from 'react-native'

import { followClock, useLoadingClock } from './social-button-clock'
import {
  type LoadingSceneProps,
  PlateCover,
  pickLight,
} from './social-button-light'
import { easeShare, wrapShare } from './social-button-path'

interface RelayPlace {
  share: number
  width: number
  height: number
}

// The logo's colors wait in the corners of the border. Together they stretch
// along their side and pass the corner on to the next one.
export function RelayEffect({
  width,
  height,
  radius,
  paint,
}: LoadingSceneProps) {
  const clock = useLoadingClock({ milliseconds: 6400, stillAt: 0.14 })

  function showDot(cornerNumber: number) {
    function readPlace(share: number) {
      return placeRunner({
        share: share + cornerNumber / CORNER_NUMBERS.length,
        width,
        height,
      })
    }

    function measureAcross(share: number) {
      return readPlace(share).across
    }

    function measureDown(share: number) {
      return readPlace(share).down
    }

    function measureLength(share: number) {
      return readPlace(share).stretchAcross
    }

    function measureTallness(share: number) {
      return readPlace(share).stretchDown
    }

    const dotLook = {
      backgroundColor: pickLight(paint.lights, cornerNumber),
      transform: [
        { translateX: followClock(clock, measureAcross) },
        { translateY: followClock(clock, measureDown) },
        { scaleX: followClock(clock, measureLength) },
        { scaleY: followClock(clock, measureTallness) },
      ],
    }

    return <Animated.View key={cornerNumber} style={[styles.dot, dotLook]} />
  }

  return (
    <>
      <View
        style={[
          styles.rim,
          { borderRadius: radius, backgroundColor: paint.border },
        ]}
      >
        {CORNER_NUMBERS.map(showDot)}
      </View>

      <PlateCover color={paint.plate} inset={RIM_WIDTH} radius={radius} />
    </>
  )
}

const RIM_WIDTH = 2

// Large enough to fill a rounded corner of the border.
const DOT_SIDE = 18
const CORNER_NUMBERS = [0, 1, 2, 3]

// Where a dot is, and how long it is stretched along the side it runs on.
export function placeRunner({ share, width, height }: RelayPlace) {
  const place = wrapShare(share) * CORNER_NUMBERS.length
  const side = Math.floor(place)
  const passed = easeShare(Math.max(0, (place - side - 0.12) / 0.88))
  const stretch = Math.sin(passed * Math.PI)

  const flat = {
    stretchAcross: 1 + stretch * ((width * 0.34) / DOT_SIDE),
    stretchDown: 1,
  }

  const upright = {
    stretchAcross: 1,
    stretchDown: 1 + stretch * ((height * 0.34) / DOT_SIDE),
  }

  if (side == 0) {
    return { across: width * passed, down: 0, ...flat }
  }

  if (side == 1) {
    return { across: width, down: height * passed, ...upright }
  }

  if (side == 2) {
    return { across: width * (1 - passed), down: height, ...flat }
  }

  return { across: 0, down: height * (1 - passed), ...upright }
}

const styles = StyleSheet.create({
  rim: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  dot: {
    position: 'absolute',
    top: -DOT_SIDE / 2,
    left: -DOT_SIDE / 2,
    width: DOT_SIDE,
    height: DOT_SIDE,
    borderRadius: DOT_SIDE / 2,
  },
})
