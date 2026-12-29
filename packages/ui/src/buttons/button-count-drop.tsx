import { useEffect, useState } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import { canUseNativeDriver } from '../device/native-driver'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { LIQUID_FEEL } from '../motion/liquid-body'
import { useIsRightToLeft } from '../motion/moving-marker'

// Out carries the first number, in takes the last one back, and a small one
// brings the next number to the count.
export type CountDropWay = 'out' | 'in' | 'feed'

interface ButtonCountDropProps {
  way: CountDropWay
  color: string
  // Half of the count's height.
  countRadius: number
}

interface DropSpring {
  value: Animated.Value
  goal: number
  feel: { stiffness: number; damping: number }
  timeScale: number
}

// A drop between the button and its count: a round front, a round back that
// comes later, and what is stretched between them. A phone moves all three
// without JavaScript.
export function ButtonCountDrop({
  way,
  color,
  countRadius,
}: ButtonCountDropProps) {
  const timeScale = useTimeScale()
  const isRightToLeft = useIsRightToLeft()
  const { from, to } = readDropWay(way)
  const [front] = useState(function createFront() {
    return new Animated.Value(from)
  })
  const [back] = useState(function createBack() {
    return new Animated.Value(from)
  })

  useEffect(
    function run() {
      const running = Animated.parallel([
        springTo({
          value: front,
          goal: to,
          feel: LIQUID_FEEL.leading,
          timeScale,
        }),
        springTo({
          value: back,
          goal: to,
          feel: LIQUID_FEEL.following,
          timeScale,
        }),
      ])

      running.start()

      return function stopRunning() {
        running.stop()
      }
    },
    [back, front, timeScale, to],
  )

  let radius = countRadius
  let sideways = -WAY_SIDEWAYS

  if (way == 'feed') {
    radius = countRadius * SMALL_DROP_SHARE
  }

  if (isRightToLeft) {
    sideways = WAY_SIDEWAYS
  }

  const round = {
    width: radius * 2,
    height: radius * 2,
    borderRadius: radius,
    backgroundColor: color,
  }
  const wayLength = Math.hypot(WAY_SIDEWAYS, WAY_DOWN)
  const angle = Math.atan2(-WAY_DOWN, -sideways)
  const middle = Animated.multiply(Animated.add(front, back), 0.5)

  function followWay(share: Animated.AnimatedNode) {
    const inverse = Animated.subtract(1, share)

    return [
      { translateX: Animated.multiply(inverse, sideways) },
      { translateY: Animated.multiply(inverse, WAY_DOWN) },
    ]
  }

  return (
    <View style={looks.center}>
      <Animated.View
        style={[looks.part, round, { transform: followWay(back) }]}
      />
      <Animated.View
        style={[looks.part, round, { transform: followWay(front) }]}
      />
      <Animated.View
        style={[
          looks.part,
          {
            width: wayLength,
            height: radius * STRETCHED_SHARE * 2,
            backgroundColor: color,
          },
          {
            transform: [
              ...followWay(middle),
              { rotate: `${angle}rad` },
              { scaleX: Animated.subtract(front, back) },
            ],
          },
        ]}
      />
    </View>
  )
}

function readDropWay(way: CountDropWay) {
  if (way == 'in') {
    return { from: 1, to: 0 }
  }

  return { from: 0, to: 1 }
}

function springTo({ value, goal, feel, timeScale }: DropSpring) {
  // A calm app is slower: twice the time is a quarter of the stiffness.
  const stiffness = feel.stiffness / Math.max(timeScale, 0.01) ** 2

  return Animated.spring(value, {
    toValue: goal,
    stiffness,
    damping: 2 * feel.damping * Math.sqrt(stiffness),
    mass: 1,
    useNativeDriver: canUseNativeDriver(),
  })
}

// From inside the button up to the count at its corner.
const WAY_SIDEWAYS = 22
const WAY_DOWN = 18
const SMALL_DROP_SHARE = 0.5
const STRETCHED_SHARE = 0.72

const looks = StyleSheet.create({
  // Everything in it is centered on the one point where the count rests.
  center: {
    width: 0,
    height: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  part: {
    position: 'absolute',
  },
})
