import { useEffect, useState } from 'react'
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { canUseNativeDriver } from './native-driver'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

export type ThinkingStepKind = 'think' | 'search' | 'read' | 'write' | 'run'
export type ThinkingStepState = 'waiting' | 'running' | 'done' | 'failed'

interface ThinkingTrailSignProps {
  kind: ThinkingStepKind
  state: ThinkingStepState
  isNew: boolean
  waitingLabel: string
}

interface GlyphProps {
  path: string
  ink: string
}

interface MovingNumber {
  start: number
  target: number
  milliseconds: number
  delay?: number
  useNativeDriver: boolean
}

// A step is a dot on the trail that grows into a bead when its turn comes. The
// bead is filled while the step runs and turns quiet when it is done.
export function ThinkingTrailSign({
  kind,
  state,
  isNew,
  waitingLabel,
}: ThinkingTrailSignProps) {
  const theme = useTheme()
  const looks = useLooks(describeLooks)
  const hasStarted = state != 'waiting'
  const isFilled = state == 'running' || state == 'failed'
  const glyphPath = pickGlyphPath(kind, state)

  const size = useMovingNumber({
    start: Number(hasStarted && isNew == false),
    target: Number(hasStarted),
    milliseconds: GROW_MILLISECONDS,
    delay: LINE_ARRIVES_MILLISECONDS,
    useNativeDriver: canUseNativeDriver(),
  })
  const fill = useMovingNumber({
    start: Number(isFilled),
    target: Number(isFilled),
    milliseconds: FILL_MILLISECONDS,
    useNativeDriver: canUseNativeDriver(),
  })

  const dotOpacity = size.interpolate({
    inputRange: [0, 0.3],
    outputRange: [1, 0],
  })
  const beadOpacity = size.interpolate({
    inputRange: [0, 0.3],
    outputRange: [0, 1],
  })
  const beadScale = size.interpolate({
    inputRange: [0, 1],
    outputRange: [DOT_SIZE / SIGN_SIZE, 1],
  })

  return (
    <View style={looks.sign}>
      {state == 'waiting' && (
        <View
          accessibilityLabel={waitingLabel}
          accessible={Platform.OS != 'web'}
          role="img"
          style={looks.wholeSign}
        />
      )}

      <Animated.View style={[looks.dot, { opacity: dotOpacity }]} />

      <Animated.View
        style={[
          looks.wholeSign,
          { opacity: beadOpacity, transform: [{ scale: beadScale }] },
        ]}
      >
        {state == 'running' && <Breath />}

        <View style={[looks.wholeSign, looks.bead]}>
          <Glyph ink={theme.mutedForeground} path={glyphPath} />
        </View>

        <Animated.View
          style={[
            looks.wholeSign,
            looks.fill,
            state == 'failed' && looks.fillFailed,
            { opacity: fill },
          ]}
        >
          <Glyph ink={pickInkOnFill(state, theme)} path={glyphPath} />
        </Animated.View>
      </Animated.View>
    </View>
  )
}

export function useMovingNumber({
  start,
  target,
  milliseconds,
  delay = 0,
  useNativeDriver,
}: MovingNumber) {
  const isMotionReduced = useReducedMotion()
  const [movingNumber] = useState(function createMovingNumber() {
    return new Animated.Value(start)
  })

  useEffect(
    function moveToTarget() {
      const move = Animated.timing(movingNumber, {
        toValue: target,
        duration: pickMotionMilliseconds(isMotionReduced, milliseconds),
        delay: pickMotionMilliseconds(isMotionReduced, delay),
        easing: Easing.bezier(0.22, 1, 0.36, 1),
        useNativeDriver,
      })

      move.start()

      return function stopMove() {
        move.stop()
      }
    },
    [
      delay,
      isMotionReduced,
      milliseconds,
      movingNumber,
      target,
      useNativeDriver,
    ],
  )

  return movingNumber
}

function Breath() {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const [breath] = useState(function createBreath() {
    return new Animated.Value(0)
  })

  useEffect(
    function breatheInAndOut() {
      if (isMotionReduced) {
        breath.setValue(1)
        return
      }

      const breathIn = breatheTo(breath, 1)
      const breathOut = breatheTo(breath, 0)
      const breaths = Animated.loop(Animated.sequence([breathIn, breathOut]))

      breaths.start()

      return function stopBreaths() {
        breaths.stop()
      }
    },
    [breath, isMotionReduced],
  )

  const opacity = breath.interpolate({
    inputRange: [0, 1],
    outputRange: [0.06, 0.16],
  })
  const scale = breath.interpolate({
    inputRange: [0, 1],
    outputRange: [1.1, 1.45],
  })

  return (
    <Animated.View
      style={[looks.wholeSign, looks.fill, { opacity, transform: [{ scale }] }]}
    />
  )
}

function breatheTo(breath: Animated.Value, target: number) {
  return Animated.timing(breath, {
    toValue: target,
    duration: BREATH_MILLISECONDS,
    easing: Easing.inOut(Easing.sin),
    useNativeDriver: canUseNativeDriver(),
  })
}

function Glyph({ path, ink }: GlyphProps) {
  return (
    <Svg fill="none" height={GLYPH_SIZE} viewBox="0 0 24 24" width={GLYPH_SIZE}>
      <Path
        d={path}
        stroke={ink}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2.2}
      />
    </Svg>
  )
}

function pickGlyphPath(kind: ThinkingStepKind, state: ThinkingStepState) {
  if (state == 'failed') {
    return CROSS_PATH
  }

  switch (kind) {
    case 'think':
      return SPARK_PATH

    case 'search':
      return LENS_PATH

    case 'read':
      return BOOK_PATH

    case 'write':
      return PENCIL_PATH

    case 'run':
      return PROMPT_PATH
  }
}

function pickInkOnFill(state: ThinkingStepState, theme: Theme) {
  if (state == 'failed') {
    return theme.destructiveForeground
  }

  return theme.primaryForeground
}

export const SIGN_SIZE = 24

const DOT_SIZE = 7
const GLYPH_SIZE = 14
const GROW_MILLISECONDS = 420
const FILL_MILLISECONDS = 360
const BREATH_MILLISECONDS = 1500

// The bead waits for the line that is on its way down to it.
const LINE_ARRIVES_MILLISECONDS = 220

const BEAD_SHADOW = '0 1px 2px rgba(0, 0, 0, 0.08)'

const SPARK_PATH =
  'M12 3c1 5.4 3.6 8 9 9-5.4 1-8 3.6-9 9-1-5.4-3.6-8-9-9 5.4-1 8-3.6 9-9Z'
const LENS_PATH =
  'M4.5 11a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0-13 0M15.8 15.8l4.7 4.7'
const BOOK_PATH =
  'M12 7.5c-2-1.6-4.7-2-8.5-2V18c3.8 0 6.5.4 8.5 2 2-1.6 4.7-2 8.5-2V5.5c-3.8 0-6.5.4-8.5 2ZM12 7.5V20'
const PENCIL_PATH =
  'M4 20l1-4.5L16.5 4a2 2 0 0 1 2.8 0l.7.7a2 2 0 0 1 0 2.8L8.5 19 4 20Z'
const PROMPT_PATH = 'M5 6.5l5.5 5.5L5 17.5M13 17.5h6.5'
const CROSS_PATH = 'M7 7l10 10M17 7 7 17'

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    sign: {
      width: SIGN_SIZE,
      height: SIGN_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    wholeSign: {
      position: 'absolute',
      top: 0,
      start: 0,
      width: SIGN_SIZE,
      height: SIGN_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: SIGN_SIZE / 2,
    },
    dot: {
      width: DOT_SIZE,
      height: DOT_SIZE,
      borderRadius: DOT_SIZE / 2,
      backgroundColor: theme.switchTrack,
    },
    bead: {
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.background,
      boxShadow: BEAD_SHADOW,
    },
    fill: {
      backgroundColor: theme.primary,
    },
    fillFailed: {
      backgroundColor: theme.destructive,
    },
  })

  return looks
}

prepareLooks(describeLooks)
