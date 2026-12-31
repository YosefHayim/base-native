import { useRef, useState } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'

import { canUseNativeDriver } from '../device/native-driver'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import type { ScratchPoint } from './scratch-card-grid'

interface FlakePlan {
  key: string
  startsBeside: number
  drift: number
  drop: number
  turn: number
  width: number
  height: number
}

interface Flake extends FlakePlan {
  fall: Animated.Value
  startX: Animated.Value
  startY: Animated.Value
}

interface FallingFlakesProps {
  flakes: readonly Flake[]
  color: string
}

interface FlakePieceProps {
  flake: Flake
  color: string
}

// The same few flakes are used over and over, so a long scratch stays light.
export function useFlakes() {
  const isMotionReduced = useReducedMotion()
  const [flakes] = useState(createFlakes)
  const nextFlakeNumber = useRef(0)
  const lastDrop = useRef<ScratchPoint>({ x: 0, y: 0 })

  function dropFlake(finger: ScratchPoint) {
    const flakeNumber = nextFlakeNumber.current
    const flake = flakes[flakeNumber]
    const distance = Math.hypot(
      finger.x - lastDrop.current.x,
      finger.y - lastDrop.current.y,
    )

    if (isMotionReduced || flake == null || distance < FLAKE_DISTANCE) {
      return
    }

    lastDrop.current = finger
    nextFlakeNumber.current = (flakeNumber + 1) % FLAKE_COUNT

    flake.startX.setValue(finger.x)
    flake.startY.setValue(finger.y)
    flake.fall.setValue(0)

    const falling = Animated.timing(flake.fall, {
      toValue: 1,
      duration: FALL_MILLISECONDS,
      easing: Easing.linear,
      useNativeDriver: canUseNativeDriver(),
    })

    falling.start()
  }

  return { flakes, dropFlake }
}

export function FallingFlakes({ flakes, color }: FallingFlakesProps) {
  return (
    <View aria-hidden={true} style={styles.air}>
      {flakes.map(function renderFlake(flake) {
        return <FlakePiece color={color} flake={flake} key={flake.key} />
      })}
    </View>
  )
}

function FlakePiece({ flake, color }: FlakePieceProps) {
  const { drift, drop, fall, height, startX, startY, startsBeside } = flake
  const { turn, width } = flake

  const opacity = fall.interpolate({
    inputRange: [0, 0.7, 1],
    outputRange: [1, 1, 0],
  })

  const driftX = fall.interpolate({
    inputRange: [0, 1],
    outputRange: [startsBeside, startsBeside + drift],
  })

  // Up a little first, then down faster and faster.
  const dropY = fall.interpolate({
    inputRange: [0, 0.2, 0.4, 0.7, 1],
    outputRange: [0, -6, -2, drop * 0.45, drop],
  })

  const rotate = fall.interpolate({
    inputRange: [0, 1],
    outputRange: [`${turn}deg`, `${turn + drift * 12}deg`],
  })

  return (
    <Animated.View
      style={[
        styles.flake,
        {
          width,
          height,
          backgroundColor: color,
          opacity,
          transform: [
            { translateX: Animated.add(startX, driftX) },
            { translateY: Animated.add(startY, dropY) },
            { rotate },
          ],
        },
      ]}
    />
  )
}

const FLAKE_COUNT = 24
const FLAKE_DISTANCE = 22
const FALL_MILLISECONDS = 620

// Every flake gets its own way of falling from its number, the same on the
// server and in the browser.
function createFlakes(): Flake[] {
  return Array.from({ length: FLAKE_COUNT }).map(
    function createFlake(_emptyFlake, flakeNumber) {
      return {
        key: `flake-${flakeNumber}`,
        startsBeside: ((flakeNumber * 19) % 33) - 16,
        drift: ((flakeNumber * 23) % 49) - 24,
        drop: 34 + ((flakeNumber * 17) % 31),
        turn: (flakeNumber * 137) % 360,
        width: 2 + (flakeNumber % 4),
        height: 1.5 + (flakeNumber % 3) / 2,
        fall: new Animated.Value(1),
        startX: new Animated.Value(0),
        startY: new Animated.Value(0),
      }
    },
  )
}

const styles = StyleSheet.create({
  air: {
    ...StyleSheet.absoluteFill,
    pointerEvents: 'none',
  },
  flake: {
    position: 'absolute',
    top: 0,
    left: 0,
    borderRadius: 0.5,
  },
})
