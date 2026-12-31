import { type ReactNode, useEffect, useState } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import type { ButtonStatus } from './status-button-places'

type ActiveStatus = Exclude<ButtonStatus, 'idle'>

interface StatusButtonSignProps {
  // The icon and the label.
  children: ReactNode
  status: ButtonStatus
  color: string
  signSide: number
}

interface StatusMarkProps {
  status: ActiveStatus
  color: string
  signSide: number
}

// The sign of the status on any plate, whatever movement the button has. The
// label stays in its place without being seen, so the button never changes
// its width.
export function StatusButtonSign({
  children,
  status,
  color,
  signSide,
}: StatusButtonSignProps) {
  const timeScale = useTimeScale()
  const isIdle = status == 'idle'
  const swap = useAnimatedValue(readSwapEnd(isIdle))

  // The mark keeps its last drawing while the label comes back. Null until the
  // button has done anything, so nothing turns unseen on a page of buttons.
  const [lastStatus, setLastStatus] = useState<ActiveStatus | null>(null)

  if (status != 'idle' && status != lastStatus) {
    setLastStatus(status)
  }

  useEffect(
    function swapLabelAndMark() {
      const swapping = Animated.timing(swap, {
        toValue: readSwapEnd(isIdle),
        duration: SWAP_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      swapping.start()

      return function stopSwap() {
        swapping.stop()
      }
    },
    [isIdle, swap, timeScale],
  )

  const labelMotion = {
    opacity: swap.interpolate({
      inputRange: [0, 0.6],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    }),
    transform: [
      {
        translateY: swap.interpolate({
          inputRange: [0, 1],
          outputRange: [0, -SWAP_DISTANCE],
        }),
      },
    ],
  }

  const markMotion = {
    opacity: swap.interpolate({
      inputRange: [0.4, 1],
      outputRange: [0, 1],
      extrapolate: 'clamp',
    }),
    transform: [
      {
        translateY: swap.interpolate({
          inputRange: [0, 1],
          outputRange: [SWAP_DISTANCE, 0],
        }),
      },
    ],
  }

  return (
    <View style={styles.face}>
      <Animated.View style={labelMotion}>{children}</Animated.View>

      <Animated.View aria-hidden={true} style={[styles.markPlace, markMotion]}>
        {lastStatus != null && (
          <StatusMark color={color} signSide={signSide} status={lastStatus} />
        )}
      </Animated.View>
    </View>
  )
}

// One line tells the whole story: it turns while the button works, closes to a
// ring when the answer is there, and the answer is drawn inside.
function StatusMark({ status, color, signSide }: StatusMarkProps) {
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const isLoading = status == 'loading'
  const turn = useAnimatedValue(0)
  const answer = useAnimatedValue(0)
  const [answerShare, setAnswerShare] = useState(0)

  useEffect(
    function turnWhileLoading() {
      if (isLoading == false) {
        return
      }

      let turnMilliseconds = TURN_MILLISECONDS

      if (isMotionReduced) {
        turnMilliseconds = CALM_TURN_MILLISECONDS
      }

      turn.setValue(0)

      const turning = Animated.loop(
        Animated.timing(turn, {
          toValue: 1,
          duration: turnMilliseconds,
          easing: Easing.linear,
          useNativeDriver: canUseNativeDriver(),
        }),
      )

      turning.start()

      return function stopTurning() {
        turning.stop()
      }
    },
    [isLoading, isMotionReduced, turn],
  )

  useEffect(
    function drawAnswer() {
      const listener = answer.addListener(function followAnswer({ value }) {
        setAnswerShare(value)
      })

      if (isLoading) {
        answer.setValue(0)
      }

      // The length of a line can't move on the native driver.
      const drawing = Animated.timing(answer, {
        toValue: readAnswerEnd(isLoading),
        duration: ANSWER_MILLISECONDS * timeScale,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: false,
      })

      drawing.start()

      return function stopDrawing() {
        drawing.stop()
        answer.removeListener(listener)
      }
    },
    [answer, isLoading, timeScale],
  )

  const closedShare = Math.min(answerShare / RING_PART, 1)
  const signShare = Math.max((answerShare - RING_PART) / (1 - RING_PART), 0)
  const arcLength = RING_LENGTH * (ARC_SHARE + (1 - ARC_SHARE) * closedShare)
  const rotate = turn.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  })

  // A failed answer shakes its head once.
  const translateX = answer.interpolate({
    inputRange: [0, RING_PART, 0.6, 0.7, 0.8, 0.9, 1],
    outputRange: readShake(status),
  })

  return (
    <Animated.View style={{ transform: [{ translateX }] }}>
      <Animated.View style={{ transform: [{ rotate }] }}>
        <Svg fill="none" height={signSide} viewBox="0 0 20 20" width={signSide}>
          <Circle
            cx={10}
            cy={10}
            opacity={0.25}
            r={RING_RADIUS}
            stroke={color}
            strokeWidth={LINE_WIDTH}
          />
          <Circle
            cx={10}
            cy={10}
            r={RING_RADIUS}
            stroke={color}
            strokeDasharray={[arcLength, RING_LENGTH]}
            strokeLinecap="round"
            strokeWidth={LINE_WIDTH}
          />
        </Svg>
      </Animated.View>

      <Svg
        fill="none"
        height={signSide}
        style={styles.sign}
        viewBox="0 0 20 20"
        width={signSide}
      >
        {signShare > 0 && status == 'done' && (
          <Path
            d="M6.4 10.3 8.9 12.8 13.7 7.6"
            stroke={color}
            strokeDasharray={[CHECK_LENGTH * signShare, CHECK_LENGTH]}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={LINE_WIDTH}
          />
        )}

        {signShare > 0 && status == 'failed' && (
          <>
            <Path
              d="M10 5.9V10.9"
              opacity={signShare}
              stroke={color}
              strokeLinecap="round"
              strokeWidth={LINE_WIDTH}
            />
            <Circle
              cx={10}
              cy={13.8}
              fill={color}
              opacity={signShare}
              r={1.1}
            />
          </>
        )}
      </Svg>
    </Animated.View>
  )
}

function readSwapEnd(isIdle: boolean): number {
  if (isIdle) {
    return 0
  }

  return 1
}

function readAnswerEnd(isLoading: boolean): number {
  if (isLoading) {
    return 0
  }

  return 1
}

function readShake(status: ActiveStatus): number[] {
  if (status == 'failed') {
    return [0, 0, -2.5, 2, -1.5, 0.8, 0]
  }

  return [0, 0, 0, 0, 0, 0, 0]
}

const SWAP_MILLISECONDS = 200
const SWAP_DISTANCE = 6
const TURN_MILLISECONDS = 800
// With reduced motion the line turns slowly, as the spinner does.
const CALM_TURN_MILLISECONDS = 3000
const ANSWER_MILLISECONDS = 520
const LINE_WIDTH = 1.8
const RING_RADIUS = 8
const RING_LENGTH = 2 * Math.PI * RING_RADIUS
const ARC_SHARE = 0.28
// The first part of the answer closes the ring, the rest draws the sign.
const RING_PART = 0.5
const CHECK_LENGTH = 11

const styles = StyleSheet.create({
  face: {
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: '100%',
  },
  markPlace: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sign: {
    position: 'absolute',
    start: 0,
    top: 0,
  },
})
