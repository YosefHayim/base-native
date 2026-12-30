import { Animated, StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { followClock, useLoadingClock } from './social-button-clock'
import { type LoadingSceneProps, pickLight } from './social-button-light'
import { easeShare, wrapShare } from './social-button-path'

interface FrameCorner {
  across: number
  down: number
}

// The button is selected as on a design canvas, and a teammate's cursor visits
// its corners.
export function CursorEffect({ width, height, paint }: LoadingSceneProps) {
  const clock = useLoadingClock({ milliseconds: 5600, stillAt: 0 })
  const [frameColor] = paint.lights
  const cursorColor = pickLight(paint.lights, 1)

  const corners: readonly FrameCorner[] = [
    { across: 0, down: 0 },
    { across: width, down: 0 },
    { across: width, down: height },
    { across: 0, down: height },
  ]

  function measureAcross(share: number) {
    const { from, to, passed } = readTrip(share, corners)

    if (from.across == 0 && to.across == 0) {
      return -measureDetour(passed)
    }

    return from.across + (to.across - from.across) * passed
  }

  function measureDown(share: number) {
    const { from, to, passed } = readTrip(share, corners)

    if (from.down == 0 && to.down == 0) {
      return -measureDetour(passed)
    }

    return from.down + (to.down - from.down) * passed
  }

  function showHandle(corner: FrameCorner, cornerNumber: number) {
    function measureSize(share: number) {
      return 1 + 0.6 * measureVisit(share - cornerNumber / corners.length)
    }

    const handleLook = {
      top: corner.down - HANDLE_SIDE / 2,
      left: corner.across - HANDLE_SIDE / 2,
      backgroundColor: HANDLE_WHITE,
      borderColor: frameColor,
      transform: [{ scale: followClock(clock, measureSize) }],
    }

    return (
      <Animated.View key={cornerNumber} style={[styles.handle, handleLook]} />
    )
  }

  const cursorLook = {
    transform: [
      { translateX: followClock(clock, measureAcross) },
      { translateY: followClock(clock, measureDown) },
    ],
  }

  return (
    <>
      <View style={[styles.frame, { borderColor: frameColor }]} />
      {corners.map(showHandle)}

      <Animated.View style={[styles.cursor, cursorLook]}>
        <Svg height={CURSOR_SIDE} viewBox="0 0 16 16" width={CURSOR_SIDE}>
          <Path
            d="M1.5 1.5 14 6.4 8.2 8.2 6.4 14Z"
            fill={cursorColor}
            stroke={HANDLE_WHITE}
            strokeLinejoin="round"
            strokeWidth={1.25}
          />
        </Svg>
      </Animated.View>
    </>
  )
}

const HANDLE_WHITE = '#ffffff'
const HANDLE_SIDE = 7
const CURSOR_SIDE = 15

const TOP_LEFT: FrameCorner = { across: 0, down: 0 }

// The cursor rests at a corner for a moment before it moves on.
function readTrip(share: number, corners: readonly FrameCorner[]) {
  const place = wrapShare(share) * corners.length
  const cornerNumber = Math.floor(place)
  const waited = Math.max(0, place - cornerNumber - 0.35)

  return {
    from: corners[cornerNumber] ?? TOP_LEFT,
    to: corners[cornerNumber + 1] ?? TOP_LEFT,
    passed: easeShare(waited / 0.65),
  }
}

// The arrow hangs to the right and below its tip. Along the top and the left it
// swings outside, so it never crosses the logo or the words.
function measureDetour(passed: number): number {
  return Math.sin(passed * Math.PI) * CURSOR_SIDE
}

function measureVisit(share: number): number {
  const distance = Math.abs(wrapShare(share + 0.5) - 0.5 - 0.04)

  return easeShare(Math.max(0, 1 - distance / 0.09))
}

const styles = StyleSheet.create({
  frame: {
    ...StyleSheet.absoluteFill,
    borderWidth: 1.5,
  },
  handle: {
    position: 'absolute',
    width: HANDLE_SIDE,
    height: HANDLE_SIDE,
    borderWidth: 1.5,
  },
  cursor: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
})
