import { useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  Platform,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Circle } from 'react-native-svg'

import { Entrance, type EntrancePreset } from './entrance'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { useReducedMotion } from './use-reduced-motion'

export type SpinnerSize = 'sm' | 'default' | 'lg' | 'xl'

interface SpinnerProps {
  size?: SpinnerSize
  label?: string | null
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function Spinner({
  size = 'default',
  label = null,
  style,
  entrance = 'rise',
}: SpinnerProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const isMotionReduced = useReducedMotion()
  const [spin] = useState(createSpin)
  const [draw] = useState(createDraw)
  const side = readSpinnerSide(size)
  const radius = (side - spinnerStroke) / 2
  const center = side / 2
  const circumference = 2 * Math.PI * radius
  const [dashOffset, setDashOffset] = useState(circumference)

  useEffect(
    function followArc() {
      function rememberDrawn(drawn: { value: number }) {
        setDashOffset(readDashOffset(circumference, drawn.value))
      }

      const follow = draw.addListener(rememberDrawn)

      function stopFollow() {
        draw.removeListener(follow)
      }

      return stopFollow
    },
    [circumference, draw],
  )

  useEffect(
    function turnArc() {
      const spinTurnMilliseconds = pickTurnMilliseconds(isMotionReduced)
      const isWeb = Platform.OS == 'web'

      const turn = Animated.timing(spin, {
        toValue: SPIN_END,
        duration: spinTurnMilliseconds,
        easing: Easing.linear,
        useNativeDriver: isWeb == false,
      })

      // The arc length is read in JavaScript, so the native driver cannot run it.
      const drawArc = Animated.timing(draw, {
        toValue: SPIN_END,
        duration: spinTurnMilliseconds,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      })

      const spinLoop = Animated.loop(turn)
      const drawLoop = Animated.loop(drawArc)

      spinLoop.start()

      if (isMotionReduced) {
        draw.setValue(CALM_ARC)
      } else {
        drawLoop.start()
      }

      function stopSpin() {
        spinLoop.stop()
        drawLoop.stop()
      }

      return stopSpin
    },
    [draw, isMotionReduced, spin],
  )

  const rotation = spin.interpolate({
    inputRange: [SPIN_START, SPIN_END],
    outputRange: ['0deg', '360deg'],
  })

  const spinLook = { transform: [{ rotate: rotation }] }
  const chosenSize = pickSpinnerBox(size)
  const dash = `${circumference} ${circumference}`
  const arcs = (
    <Svg height={side} width={side}>
      <Circle
        cx={center}
        cy={center}
        fill="none"
        r={radius}
        stroke={theme.border}
        strokeWidth={spinnerStroke}
      />

      <Circle
        cx={center}
        cy={center}
        fill="none"
        r={radius}
        stroke={theme.foreground}
        strokeDasharray={dash}
        strokeDashoffset={dashOffset}
        strokeLinecap="round"
        strokeWidth={spinnerStroke}
      />
    </Svg>
  )

  const isLabelMissing = label == null

  if (isLabelMissing) {
    const arcLook = [chosenSize, style]

    return (
      <Entrance preset={entrance} style={arcLook}>
        <Animated.View
          accessibilityLabel="Loading"
          accessible={true}
          role="status"
          style={[chosenSize, spinLook]}
        >
          {arcs}
        </Animated.View>
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance}>
      <View
        accessibilityLabel={label}
        accessible={true}
        role="status"
        style={[looks.beside, style]}
      >
        <Animated.View accessible={false} style={[chosenSize, spinLook]}>
          {arcs}
        </Animated.View>

        <Text style={looks.label}>{label}</Text>
      </View>
    </Entrance>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    beside: {
      alignItems: 'center',
      alignSelf: 'flex-start',
      flexDirection: 'row',
      gap: theme.actionGap,
    },
    label: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
  })

  return looks
}

function pickTurnMilliseconds(isMotionReduced: boolean): number {
  if (isMotionReduced) {
    return CALM_TURN_MILLISECONDS
  }

  return TURN_MILLISECONDS
}

function readDashOffset(circumference: number, drawn: number): number {
  return circumference * (1 - drawn)
}

export function readSpinnerSide(size: SpinnerSize): number {
  switch (size) {
    case 'sm':
      return SPINNER_SMALL_SIZE

    case 'default':
      return SPINNER_DEFAULT_SIZE

    case 'lg':
      return SPINNER_LARGE_SIZE

    case 'xl':
      return SPINNER_EXTRA_LARGE_SIZE
  }
}

export function pickSpinnerBox(size: SpinnerSize): ViewStyle {
  const side = readSpinnerSide(size)

  return {
    width: side,
    height: side,
  }
}

function createSpin() {
  return new Animated.Value(SPIN_START)
}

function createDraw() {
  return new Animated.Value(SPIN_START)
}

const SPINNER_SMALL_SIZE = 12
const SPINNER_DEFAULT_SIZE = 16
const SPINNER_LARGE_SIZE = 24
const SPINNER_EXTRA_LARGE_SIZE = 32
const TURN_MILLISECONDS = 900
// With reduced motion a quarter arc turns slowly and keeps its length.
const CALM_TURN_MILLISECONDS = 3000
const CALM_ARC = 0.25
const SPIN_START = 0
const SPIN_END = 1
const spinnerStroke = 2

prepareLooks(describeLooks)
