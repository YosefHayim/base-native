import { type ReactNode, useContext, useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  type EasingFunction,
  I18nManager,
  Platform,
  type StyleProp,
  type ViewProps,
  type ViewStyle,
} from 'react-native'
import { useDesign } from './design-provider'
import { canUseNativeDriver } from './native-driver'
import { sharedDirection } from './shared-direction'
import { useReducedMotion, useTimeScale } from './use-reduced-motion'

export const entrancePresets = [
  'none',
  'fade',
  'rise',
  'drop',
  'slide-start',
  'slide-end',
  'grow',
  'settle',
  'pop',
  'stamp',
  'tilt',
  'turn',
  'swing',
  'unfold',
  'bounce',
  'float',
] as const

export type EntrancePreset = (typeof entrancePresets)[number]

type MovingPreset = Exclude<EntrancePreset, 'none'>

// React Native's View types omit dir. React Native Web forwards it to the element.
declare module 'react-native' {
  interface ViewProps {
    dir?: 'ltr' | 'rtl'
  }
}

interface EntranceProps {
  children: ReactNode
  dir?: 'ltr' | 'rtl' | undefined
  pointerEvents?: ViewProps['pointerEvents']
  preset?: EntrancePreset | undefined
  style?: StyleProp<ViewStyle>
}

// One amount for every stop of the movement. The last one is the rest.
type Move =
  | {
      property: 'translateX' | 'translateY' | 'scale' | 'scaleY' | 'perspective'
      amounts: readonly number[]
    }
  | {
      property: 'rotate' | 'rotateX' | 'rotateY'
      amounts: readonly string[]
    }

interface Movement {
  milliseconds: number
  easing: EasingFunction
  moves: readonly Move[]
  // Shares of the whole movement, one for every amount. Usually start and end.
  stops?: readonly number[]
  // The share at which it is no longer see-through. Usually the end.
  solidAt?: number
  origin?: 'top'
}

interface MovementMoment {
  movement: Movement
  progress: Animated.Value
  isRightToLeft: boolean
}

// Without a preset of its own it is the entrance of the design.
export function Entrance({
  children,
  dir,
  pointerEvents,
  preset,
  style,
}: EntranceProps) {
  const { motion } = useDesign()
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const isRightToLeft = useIsRightToLeft()
  const shownPreset = preset ?? motion.entrance
  const [hasLanded, setHasLanded] = useState(shownPreset == 'none')
  const [progress] = useState(function createProgress() {
    return new Animated.Value(0)
  })

  const movement = pickMovement(shownPreset, isMotionReduced)
  let { milliseconds } = movement

  // The fade that is left with less motion keeps its time.
  if (isMotionReduced == false) {
    milliseconds *= timeScale
  }

  useEffect(
    function playEntrance() {
      if (hasLanded) {
        return
      }

      const entering = Animated.timing(progress, {
        toValue: 1,
        duration: milliseconds,
        easing: movement.easing,
        useNativeDriver: canUseNativeDriver(),
      })

      entering.start(function rememberLanding({ finished }) {
        if (finished) {
          setHasLanded(true)
        }
      })

      return function stopEntrance() {
        entering.stop()
      }
    },
    [hasLanded, milliseconds, movement, progress],
  )

  const direction = dir != null && { dir }

  // A transform that stays behind blurs text, so the landed one has none.
  if (hasLanded) {
    return (
      <Animated.View {...direction} pointerEvents={pointerEvents} style={style}>
        {children}
      </Animated.View>
    )
  }

  const motionStyle = describeMoment({ movement, progress, isRightToLeft })

  return (
    <Animated.View
      {...direction}
      pointerEvents={pointerEvents}
      style={[motionStyle, style]}
    >
      {children}
    </Animated.View>
  )
}

const EYE_DISTANCE = 900

const usualEase = Easing.inOut(Easing.ease)
const glide = Easing.bezier(0.2, 0.8, 0.2, 1)
const spring = Easing.bezier(0.34, 1.7, 0.5, 1)
const fall = Easing.bezier(0.42, 0, 1, 1)
const calmDown = Easing.bezier(0, 0, 0.58, 1)
const fallAndCalmDown = Easing.bezier(0.42, 0, 0.58, 1)

// Sideways amounts are written for a page that reads from left to right.
const movements: Readonly<Record<MovingPreset, Movement>> = {
  fade: {
    milliseconds: 200,
    easing: usualEase,
    moves: [],
  },
  rise: {
    milliseconds: 200,
    easing: usualEase,
    moves: [{ property: 'translateY', amounts: [8, 0] }],
  },
  drop: {
    milliseconds: 320,
    easing: glide,
    moves: [{ property: 'translateY', amounts: [-28, 0] }],
  },
  'slide-start': {
    milliseconds: 340,
    easing: glide,
    moves: [{ property: 'translateX', amounts: [-40, 0] }],
  },
  'slide-end': {
    milliseconds: 340,
    easing: glide,
    moves: [{ property: 'translateX', amounts: [40, 0] }],
  },
  grow: {
    milliseconds: 280,
    easing: glide,
    moves: [{ property: 'scale', amounts: [0.86, 1] }],
  },
  settle: {
    milliseconds: 320,
    easing: glide,
    moves: [{ property: 'scale', amounts: [1.12, 1] }],
  },
  pop: {
    milliseconds: 460,
    easing: spring,
    moves: [{ property: 'scale', amounts: [0.6, 1] }],
  },
  stamp: {
    milliseconds: 340,
    easing: fall,
    stops: [0, 0.7, 1],
    solidAt: 0.7,
    moves: [{ property: 'scale', amounts: [1.5, 0.96, 1] }],
  },
  tilt: {
    milliseconds: 460,
    easing: glide,
    moves: [
      { property: 'perspective', amounts: [EYE_DISTANCE, EYE_DISTANCE] },
      { property: 'rotateX', amounts: ['-52deg', '0deg'] },
      { property: 'translateY', amounts: [24, 0] },
    ],
  },
  turn: {
    milliseconds: 520,
    easing: glide,
    moves: [
      { property: 'perspective', amounts: [EYE_DISTANCE, EYE_DISTANCE] },
      { property: 'rotateY', amounts: ['62deg', '0deg'] },
    ],
  },
  swing: {
    milliseconds: 760,
    easing: calmDown,
    stops: [0, 0.45, 0.75, 1],
    solidAt: 0.45,
    moves: [
      { property: 'rotate', amounts: ['-9deg', '5deg', '-2deg', '0deg'] },
    ],
    origin: 'top',
  },
  unfold: {
    milliseconds: 380,
    easing: glide,
    moves: [{ property: 'scaleY', amounts: [0.1, 1] }],
    origin: 'top',
  },
  bounce: {
    milliseconds: 720,
    easing: fallAndCalmDown,
    stops: [0, 0.5, 0.7, 0.87, 0.94, 1],
    solidAt: 0.5,
    moves: [{ property: 'translateY', amounts: [-46, 0, -12, 0, -3, 0] }],
  },
  float: {
    milliseconds: 1100,
    easing: glide,
    moves: [{ property: 'translateY', amounts: [34, 0] }],
  },
}

// None has landed before it starts, so its movement is never seen.
export function pickMovement(
  preset: EntrancePreset,
  isMotionReduced: boolean,
): Movement {
  if (isMotionReduced || preset == 'none') {
    return movements.fade
  }

  return movements[preset]
}

function describeMoment({ movement, progress, isRightToLeft }: MovementMoment) {
  const { moves, stops = [0, 1], solidAt = 1, origin } = movement

  // A springy movement goes past its end, and opacity must stop at 1.
  const opacity = progress.interpolate({
    inputRange: [0, solidAt],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  })

  const transform = moves.map(function followMove(move) {
    const amount = progress.interpolate<number | string>({
      inputRange: stops,
      outputRange: readAmounts(move, isRightToLeft),
    })

    return { [move.property]: amount }
  })

  return { opacity, transform, transformOrigin: origin }
}

export function readAmounts(move: Move, isRightToLeft: boolean) {
  if (move.property == 'translateX' && isRightToLeft) {
    return move.amounts.map(function mirrorDistance(distance) {
      return -distance
    })
  }

  return move.amounts
}

// A phone follows its own language, the web follows the DirectionProvider.
function useIsRightToLeft(): boolean {
  const direction = useContext(sharedDirection)

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}
