import { Animated, StyleSheet, View } from 'react-native'

import { followClock, useLoadingClock } from './social-button-clock'
import { type LoadingSceneProps, PlateSurface } from './social-button-light'
import { easeShare, measurePassed } from './social-button-path'

// The two strokes of the letter X: one drawn as an outline, one as a line. They
// come from both sides and cross in the middle.
export function BeamsEffect({
  width,
  height,
  radius,
  paint,
  contentWidth,
  contentMiddle,
}: LoadingSceneProps) {
  const clock = useLoadingClock({ milliseconds: 3000, stillAt: 0.24 })
  const strokeStart = -height
  const strokeEnd = width + height

  function placeForward(share: number) {
    return strokeStart + (strokeEnd - strokeStart) * easeBetween(share)
  }

  function placeBackward(share: number) {
    return strokeEnd - (strokeEnd - strokeStart) * easeBetween(share)
  }

  // Behind the logo and the words the strokes are only a hint.
  function measureStrength(share: number) {
    const fromMiddle = Math.abs(placeForward(share) - contentMiddle)

    const cleared = measurePassed({
      share: fromMiddle,
      from: contentWidth / 2 - height * 0.2,
      to: contentWidth / 2 + height * 0.6,
    })

    return 0.16 + 0.5 * easeShare(cleared)
  }

  const opacity = followClock(clock, measureStrength)

  const forwardLook = {
    opacity,
    transform: [
      { translateX: followClock(clock, placeForward) },
      { skewX: '38deg' },
    ],
  }

  const backwardLook = {
    opacity,
    transform: [
      { translateX: followClock(clock, placeBackward) },
      { skewX: '-38deg' },
    ],
  }

  return (
    <PlateSurface paint={paint} radius={radius}>
      <Animated.View
        style={[styles.outline, forwardLook, { borderColor: paint.shade }]}
      />

      <Animated.View style={[styles.stroke, backwardLook]}>
        <View style={[styles.line, { backgroundColor: paint.shade }]} />
      </Animated.View>
    </PlateSurface>
  )
}

// Only a little slower at both ends, so the button is never empty for long.
function easeBetween(share: number): number {
  return share * 0.6 + easeShare(share) * 0.4
}

const OUTLINE_WIDTH = 9
const LINE_WIDTH = 1.5

const styles = StyleSheet.create({
  outline: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: -OUTLINE_WIDTH / 2,
    width: OUTLINE_WIDTH,
    borderLeftWidth: LINE_WIDTH,
    borderRightWidth: LINE_WIDTH,
  },
  stroke: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: -LINE_WIDTH / 2,
  },
  line: {
    flex: 1,
    width: LINE_WIDTH,
  },
})
