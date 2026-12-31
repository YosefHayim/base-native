import { memo, useId, useMemo } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  Stop,
} from 'react-native-svg'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import {
  type BreathPart,
  type BreathParts,
  type BreathPhase,
  readRoundLength,
} from './rhythm'

interface BreathFlowerProps {
  // 0 is folded together, 1 is wide open.
  openness: Animated.AnimatedInterpolation<number>
  side: number
}

interface PetalProps extends BreathFlowerProps {
  turnDegrees: number
}

interface BreathRingProps {
  parts: BreathParts
  phase: BreathPhase
  hasBegun: boolean
  place: Animated.Value
  side: number
}

const PETAL_COUNT = 12
const PETAL_TURNS = Array.from(
  { length: PETAL_COUNT },
  function toTurn(_, petalIndex) {
    return (petalIndex * 360) / PETAL_COUNT
  },
)

// Drawn from its root at 0, 0 up to its tip. One side is fuller than the other,
// so the closed petals lie in each other like a bud.
const PETAL_PATH =
  'M0 0 C24 -6 43 -26 43 -50 C42 -75 18 -90 0 -101 C-15 -89 -37 -71 -36 -44 C-35 -22 -16 -6 0 0 Z'

const ROOT_SHARE = 0.11
const REACH_SHARE = 0.455
const FOLDED_LEAN = '104deg'
const FOLDED_SIZE = 0.68

// Drawn once for each size. A breath only moves the petals.
export const BreathFlower = memo(function BreathFlower({
  openness,
  side,
}: BreathFlowerProps) {
  return PETAL_TURNS.map(function drawPetal(turnDegrees) {
    return (
      <Petal
        key={turnDegrees}
        openness={openness}
        side={side}
        turnDegrees={turnDegrees}
      />
    )
  })
})

function Petal({ openness, side, turnDegrees }: PetalProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const reactId = useId()
  const paintId = `breath-petal-${reactId.replaceAll(':', '')}`

  const root = side * ROOT_SHARE
  const petalLength = side * REACH_SHARE - root

  const petalPlace = useMemo(
    function describePlace() {
      const lean = openness.interpolate({
        inputRange: [0, 1],
        outputRange: [FOLDED_LEAN, '0deg'],
        extrapolate: 'clamp',
      })

      const size = openness.interpolate({
        inputRange: [0, 1],
        outputRange: [FOLDED_SIZE, 1],
        extrapolate: 'clamp',
      })

      return {
        transform: [
          { rotate: `${turnDegrees}deg` },
          { translateY: -root },
          { rotate: lean },
          { scale: size },
        ],
      }
    },
    [openness, root, turnDegrees],
  )

  return (
    <Animated.View style={[styles.layer, styles.middle, petalPlace]}>
      <Svg
        aria-hidden
        height={petalLength * 2}
        viewBox="-102 -102 204 204"
        width={petalLength * 2}
      >
        <Defs>
          <LinearGradient
            gradientUnits="userSpaceOnUse"
            id={paintId}
            x1={0}
            x2={0}
            y1={0}
            y2={-100}
          >
            <Stop offset="0" stopColor={design.primaryInk} stopOpacity={0.05} />
            <Stop
              offset="0.55"
              stopColor={design.primaryInk}
              stopOpacity={0.1}
            />
            <Stop offset="1" stopColor={design.primaryInk} stopOpacity={0.2} />
          </LinearGradient>
        </Defs>

        <Path
          d={PETAL_PATH}
          fill={`url(#${paintId})`}
          stroke={design.primaryInk}
          strokeLinejoin="round"
          strokeOpacity={0.2}
          strokeWidth={0.9}
        />
      </Svg>
    </Animated.View>
  )
}

const RING_LINE = 1.5
const RING_GAP = 10
const BEAD_SIZE = 7

// The whole round once around: each part as long as it lasts, and a bead that
// shows where the breath is.
export function BreathRing({
  parts,
  phase,
  hasBegun,
  place,
  side,
}: BreathRingProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  const roundLength = readRoundLength(parts)
  const middle = side / 2
  const radius = (side - BEAD_SIZE) / 2
  const ringLength = 2 * Math.PI * radius

  const beadTurn = place.interpolate({
    inputRange: [0, roundLength],
    outputRange: ['0deg', '360deg'],
  })

  function pickPartColor(part: BreathPart) {
    if (hasBegun && part.phase == phase) {
      return design.primaryInk
    }

    return design.border
  }

  return (
    <>
      <Svg aria-hidden height={side} style={styles.layer} width={side}>
        <G transform={`rotate(-90, ${middle}, ${middle})`}>
          {parts.map(function drawPart(part) {
            const start = (part.start / roundLength) * ringLength
            const end = (part.end / roundLength) * ringLength
            const lineLength = Math.max(end - start - RING_GAP, 0.1)

            return (
              <Circle
                cx={middle}
                cy={middle}
                fill="none"
                key={part.phase}
                r={radius}
                stroke={pickPartColor(part)}
                strokeDasharray={[lineLength, ringLength]}
                strokeDashoffset={-(start + RING_GAP / 2)}
                strokeLinecap="round"
                strokeWidth={RING_LINE}
              />
            )
          })}
        </G>
      </Svg>

      <Animated.View
        style={[styles.layer, { transform: [{ rotate: beadTurn }] }]}
      >
        <View style={styles.bead} />
      </Animated.View>
    </>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    layer: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
    },
    middle: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    bead: {
      width: BEAD_SIZE,
      height: BEAD_SIZE,
      alignSelf: 'center',
      borderRadius: BEAD_SIZE / 2,
      backgroundColor: design.primaryInk,
    },
  })

  return styles
}

prepareStyles(createStyles)
