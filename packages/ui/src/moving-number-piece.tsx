import { useLayoutEffect, useState } from 'react'
import {
  Animated,
  Easing,
  type EasingFunction,
  StyleSheet,
  Text,
  type TextStyle,
  View,
} from 'react-native'

import { DigitReel } from './digit-reel'
import { canUseNativeDriver } from './native-driver'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

export type NumberEffect =
  'none' | 'roll' | 'slide' | 'flip' | 'fade' | 'bounce' | 'count'

export type PieceEffect = Exclude<NumberEffect, 'none' | 'count'>

type SwapEffect = Exclude<PieceEffect, 'roll'>

export interface Letters {
  look: TextStyle
  rowHeight: number
}

interface MovingPieceProps {
  characters: string
  // What stood here before: nothing for a new piece.
  firstCharacters: string
  isDigit: boolean
  isRising: boolean
  isHurried: boolean
  effect: PieceEffect
  letters: Letters
}

interface SwappingPieceProps extends MovingPieceProps {
  effect: SwapEffect
}

interface Swap {
  from: string
  to: string
  isRunning: boolean
  isHurried: boolean
  progress: Animated.Value
}

interface SwapChange {
  swap: Swap
  characters: string
  effect: SwapEffect
  isHurried: boolean
}

interface SwapMoment {
  effect: SwapEffect
  progress: Animated.Value
  rowHeight: number
  isRising: boolean
}

interface Timing {
  milliseconds: number
  easing: EasingFunction
}

export function MovingPiece({ effect, ...piece }: MovingPieceProps) {
  if (effect != 'roll') {
    return <SwappingPiece effect={effect} {...piece} />
  }

  if (piece.isDigit) {
    return (
      <DigitReel
        digit={Number(piece.characters)}
        isHurried={piece.isHurried}
        isRising={piece.isRising}
        letterStyle={piece.letters.look}
        milliseconds={ROLL_MILLISECONDS}
        rowHeight={piece.letters.rowHeight}
        startsAtZero={piece.firstCharacters == '' && piece.isHurried == false}
      />
    )
  }

  return <SwappingPiece effect="fade" {...piece} />
}

function SwappingPiece({
  characters,
  firstCharacters,
  isRising,
  isHurried,
  effect,
  letters,
}: SwappingPieceProps) {
  const isMotionReduced = useReducedMotion()
  const [swap, setSwap] = useState(function createSwap() {
    if (isHurried) {
      return startHurriedSwap(effect, characters)
    }

    return startSwap(firstCharacters, characters)
  })

  const nextSwap = pickNextSwap({ swap, characters, effect, isHurried })

  if (nextSwap != swap) {
    setSwap(nextSwap)
  }

  const { progress } = swap

  useLayoutEffect(
    function playSwap() {
      const { milliseconds, easing } = pickSwapTiming(effect, swap.isHurried)

      const motion = Animated.timing(progress, {
        toValue: 1,
        duration: pickMotionMilliseconds(isMotionReduced, milliseconds),
        easing,
        useNativeDriver: canUseNativeDriver(),
      })

      motion.start(function rememberLanding({ finished }) {
        if (finished) {
          setSwap(landSwap)
        }
      })

      return function stopSwap() {
        motion.stop()
      }
    },
    [effect, isMotionReduced, progress, swap.isHurried],
  )

  if (swap.isRunning == false) {
    return (
      <Text allowFontScaling={false} style={letters.look}>
        {swap.to}
      </Text>
    )
  }

  const { arriving, leaving } = describeSwap({
    effect,
    progress,
    rowHeight: letters.rowHeight,
    isRising,
  })

  return (
    <View>
      <Animated.View style={arriving}>
        <Text allowFontScaling={false} style={letters.look}>
          {swap.to}
        </Text>
      </Animated.View>

      <Animated.View style={[looks.leaving, leaving]}>
        <Text allowFontScaling={false} style={letters.look}>
          {swap.from}
        </Text>
      </Animated.View>
    </View>
  )
}

const ROLL_MILLISECONDS = 520
const HURRIED_MILLISECONDS = 180

// Longer than the longest effect, so nothing is cut off.
export const SETTLE_MILLISECONDS = 620

const looks = StyleSheet.create({
  leaving: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
})

export function pickNextSwap({
  swap,
  characters,
  effect,
  isHurried,
}: SwapChange): Swap {
  if (isHurried == false && swap.to != characters) {
    return startSwap(swap.to, characters)
  }

  // A calm movement that a hurried change meets would still show the number
  // before, so it hurries too.
  const isOvertaken = swap.isRunning && swap.isHurried == false

  if (isHurried && (swap.to != characters || isOvertaken)) {
    return startHurriedSwap(effect, characters)
  }

  return swap
}

export function startSwap(from: string, to: string): Swap {
  return {
    from,
    to,
    isRunning: from != to,
    isHurried: false,
    progress: new Animated.Value(0),
  }
}

// Only the end of the movement: the newest characters are there at once and
// nothing covers them, so a dragged number is always right and easy to read.
function startHurriedSwap(effect: SwapEffect, to: string): Swap {
  return {
    from: '',
    to,
    isRunning: true,
    isHurried: true,
    progress: new Animated.Value(pickHurriedStart(effect)),
  }
}

function pickHurriedStart(effect: SwapEffect): number {
  switch (effect) {
    case 'slide':
      return 0.8

    case 'flip':
      return 0.62

    case 'fade':
      return 0.8

    case 'bounce':
      return 0.46
  }
}

function landSwap(swap: Swap): Swap {
  return { ...swap, isRunning: false }
}

function pickSwapTiming(effect: SwapEffect, isHurried: boolean): Timing {
  if (isHurried) {
    return {
      milliseconds: HURRIED_MILLISECONDS,
      easing: Easing.out(Easing.quad),
    }
  }

  switch (effect) {
    case 'slide':
      return { milliseconds: 380, easing: Easing.out(Easing.cubic) }

    case 'flip':
      return { milliseconds: 420, easing: Easing.inOut(Easing.quad) }

    case 'fade':
      return { milliseconds: 420, easing: Easing.inOut(Easing.quad) }

    case 'bounce':
      return { milliseconds: 600, easing: Easing.linear }
  }
}

function describeSwap(moment: SwapMoment) {
  switch (moment.effect) {
    case 'slide':
      return describeSlide(moment)

    case 'flip':
      return describeFlip(moment)

    case 'fade':
      return describeFade(moment.progress)

    case 'bounce':
      return describeBounce(moment)
  }
}

// A growing number comes from below, a falling one from above.
function describeSlide({ progress, rowHeight, isRising }: SwapMoment) {
  let way = rowHeight * SLIDE_SHARE

  if (isRising == false) {
    way = -way
  }

  return {
    arriving: {
      opacity: progress.interpolate({
        inputRange: [0, 0.25, 0.85],
        outputRange: [0, 0, 1],
        extrapolate: 'clamp',
      }),
      transform: [
        {
          translateY: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [way, 0],
          }),
        },
      ],
    },
    leaving: {
      opacity: progress.interpolate({
        inputRange: [0, 0.5],
        outputRange: [1, 0],
        extrapolate: 'clamp',
      }),
      transform: [
        {
          translateY: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0, -way],
          }),
        },
      ],
    },
  }
}

// The old side turns away until only its edge is left, then the new side comes
// round, swings a little too far and rests.
function describeFlip({ progress, isRising }: SwapMoment) {
  let edge = 90
  let swing = 14

  if (isRising == false) {
    edge = -edge
    swing = -swing
  }

  return {
    arriving: {
      opacity: progress.interpolate({
        inputRange: [0, 0.4, 0.41],
        outputRange: [0, 0, 1],
        extrapolate: 'clamp',
      }),
      transform: [
        { perspective: FLIP_PERSPECTIVE },
        {
          rotateX: progress.interpolate({
            inputRange: [0, 0.4, 0.8, 1],
            outputRange: [`${-edge}deg`, `${-edge}deg`, `${swing}deg`, '0deg'],
          }),
        },
      ],
    },
    leaving: {
      opacity: progress.interpolate({
        inputRange: [0, 0.4, 0.41],
        outputRange: [1, 1, 0],
        extrapolate: 'clamp',
      }),
      transform: [
        { perspective: FLIP_PERSPECTIVE },
        {
          rotateX: progress.interpolate({
            inputRange: [0, 0.4, 1],
            outputRange: ['0deg', `${edge}deg`, `${edge}deg`],
          }),
        },
      ],
    },
  }
}

function describeFade(progress: Animated.Value) {
  return {
    arriving: {
      opacity: progress.interpolate({
        inputRange: [0, 0.3, 1],
        outputRange: [0, 0, 1],
      }),
      transform: [
        {
          scale: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0.86, 1],
          }),
        },
      ],
    },
    leaving: {
      opacity: progress.interpolate({
        inputRange: [0, 0.6, 1],
        outputRange: [1, 0, 0],
      }),
      transform: [
        {
          scale: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [1, 1.12],
          }),
        },
      ],
    },
  }
}

// Falls in from above, is pressed flat by its own weight and springs back.
function describeBounce({ progress, rowHeight }: SwapMoment) {
  return {
    arriving: {
      opacity: progress.interpolate({
        inputRange: [0, 0.08, 0.24, 1],
        outputRange: [0, 0, 1, 1],
      }),
      transform: [
        {
          translateY: progress.interpolate({
            inputRange: [0, 0.34, 0.46, 0.64, 0.8, 1],
            outputRange: [
              -rowHeight * BOUNCE_DROP_SHARE,
              0,
              rowHeight * 0.07,
              -rowHeight * 0.1,
              0,
              0,
            ],
            easing: Easing.inOut(Easing.quad),
          }),
        },
        {
          scaleY: progress.interpolate({
            inputRange: [0, 0.34, 0.46, 0.64, 0.8, 1],
            outputRange: [1.1, 1.04, 0.82, 1.05, 0.98, 1],
            easing: Easing.inOut(Easing.quad),
          }),
        },
      ],
    },
    leaving: {
      opacity: progress.interpolate({
        inputRange: [0, 0.3, 1],
        outputRange: [1, 0, 0],
      }),
      transform: [
        {
          translateY: progress.interpolate({
            inputRange: [0, 0.3, 1],
            outputRange: [0, rowHeight * 0.3, rowHeight * 0.3],
          }),
        },
        {
          scaleY: progress.interpolate({
            inputRange: [0, 0.3, 1],
            outputRange: [1, 0.6, 0.6],
          }),
        },
      ],
    },
  }
}

const SLIDE_SHARE = 0.8
const BOUNCE_DROP_SHARE = 0.7
const FLIP_PERSPECTIVE = 240
