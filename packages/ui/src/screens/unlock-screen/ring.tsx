import { type ReactNode, useEffect } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import { useDesign } from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion, useTimeScale } from '../../hooks/use-reduced-motion'
import { pickAvatarSize } from '../../people/avatar/avatar'

export type UnlockMoment = 'resting' | 'checking' | 'wrong' | 'open'

interface UnlockRingProps {
  moment: UnlockMoment
  // A PIN cuts the ring into one part for each digit. Without a PIN it is one part.
  partCount: number
  filledCount: number
  // Every new number moves the ring gently from side to side once.
  wrongCount: number
  // The person's face, in the middle.
  children: ReactNode
}

// The ring around someone's face is the lock: it fills while they type, runs
// around while the phone looks, and closes when it is really them.
export function UnlockRing({
  moment,
  partCount,
  filledCount,
  wrongCount,
  children,
}: UnlockRingProps) {
  const design = useDesign()
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const turning = useAnimatedValue(0)
  const shaking = useAnimatedValue(0)

  const ringSide = pickAvatarSize('xl', design) + ROOM_AROUND_FACE
  const wholeSize = { width: ringSide, height: ringSide }
  const isChecking = moment == 'checking'
  const partNumbers = Array.from(Array(partCount).keys())

  let lineColor = design.primary

  if (moment == 'wrong') {
    lineColor = design.destructive
  }

  // While checking and once open, the parts are one ring again.
  const isInParts = moment == 'resting' || moment == 'wrong'

  let wholeRingColor = design.border

  if (moment == 'open' || moment == 'wrong') {
    wholeRingColor = lineColor
  }

  useEffect(
    function runAroundWhileChecking() {
      if (isChecking == false || isMotionReduced) {
        return
      }

      turning.setValue(0)

      const running = Animated.loop(
        Animated.timing(turning, {
          toValue: 1,
          duration: 1100,
          easing: Easing.linear,
          useNativeDriver: canUseNativeDriver(),
        }),
      )

      running.start()

      return function stopRunning() {
        running.stop()
      }
    },
    [isChecking, isMotionReduced, turning],
  )

  useEffect(
    function shakeWhenWrong() {
      if (wrongCount == 0) {
        return
      }

      shaking.setValue(0)

      const shake = Animated.timing(shaking, {
        toValue: 1,
        duration: 360 * timeScale,
        easing: Easing.out(Easing.quad),
        useNativeDriver: canUseNativeDriver(),
      })

      shake.start()
    },
    [wrongCount, shaking, timeScale],
  )

  const turn = turning.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  })

  const sideStep = shaking.interpolate({
    inputRange: [0, 0.2, 0.45, 0.7, 1],
    outputRange: [0, -9, 7, -4, 0],
  })

  return (
    <Animated.View
      style={[
        styles.whole,
        wholeSize,
        { transform: [{ translateX: sideStep }] },
      ]}
    >
      <View style={styles.ring}>
        <Svg height={ringSide} width={ringSide}>
          {isInParts == false && (
            <RingPart
              color={wholeRingColor}
              partCount={1}
              partNumber={0}
              ringSide={ringSide}
            />
          )}

          {isInParts &&
            partNumbers.map(function showPart(partNumber) {
              let partColor = design.border

              if (partNumber < filledCount || moment == 'wrong') {
                partColor = lineColor
              }

              return (
                <RingPart
                  color={partColor}
                  key={partNumber}
                  partCount={partCount}
                  partNumber={partNumber}
                  ringSide={ringSide}
                />
              )
            })}
        </Svg>
      </View>

      {isChecking && (
        <Animated.View style={[styles.ring, { transform: [{ rotate: turn }] }]}>
          <Svg height={ringSide} width={ringSide}>
            <RingPart
              color={lineColor}
              partCount={RUNNER_SHARE}
              partNumber={0}
              ringSide={ringSide}
            />
          </Svg>
        </Animated.View>
      )}

      {/* The title under the ring says the name. */}
      <View aria-hidden={true}>{children}</View>
    </Animated.View>
  )
}

interface RingPartProps {
  color: string
  partCount: number
  partNumber: number
  ringSide: number
}

function RingPart({ color, partCount, partNumber, ringSide }: RingPartProps) {
  const middle = ringSide / 2
  const radius = middle - LINE_WIDTH / 2
  const ringLength = 2 * Math.PI * radius

  let gap = PART_GAP

  if (partCount == 1) {
    gap = 0
  }

  const partLength = ringLength / partCount - gap
  const halfGapTurn = (gap / 2 / ringLength) * 360
  // A circle starts at three o'clock, and a clock starts at twelve.
  const startTurn = (partNumber / partCount) * 360 - 90 + halfGapTurn

  return (
    <Circle
      cx={middle}
      cy={middle}
      fill="none"
      r={radius}
      stroke={color}
      strokeDasharray={[partLength, ringLength]}
      strokeLinecap="round"
      strokeWidth={LINE_WIDTH}
      transform={`rotate(${startTurn} ${middle} ${middle})`}
    />
  )
}

const LINE_WIDTH = 4
const ROOM_AROUND_FACE = 24
// Wide enough that the round ends of two parts don't touch.
const PART_GAP = 12
// The part that runs around is a third of the ring.
const RUNNER_SHARE = 3

const styles = StyleSheet.create({
  whole: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    ...StyleSheet.absoluteFill,
  },
})
