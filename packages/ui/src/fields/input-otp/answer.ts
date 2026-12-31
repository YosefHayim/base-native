import { useEffect } from 'react'
import { Animated, Easing } from 'react-native'

import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'

interface CodeAnswer {
  isGiven: boolean
  // How many codes came while this answer was still shown.
  codesTriedAgain?: number
  milliseconds: number
  // How long it takes to go away when somebody types again.
  millisecondsBack: number
}

interface SlotInCode {
  index: number
  slotCount: number
}

// 0 is no answer and 1 is an answer that has been shown completely.
export function useCodeAnswer({
  isGiven,
  codesTriedAgain = 0,
  milliseconds,
  millisecondsBack,
}: CodeAnswer): Animated.Value {
  const timeScale = useTimeScale()
  const answer = useAnimatedValue(Number(isGiven))

  useEffect(
    function playAnswer() {
      let duration = millisecondsBack

      if (isGiven) {
        duration = milliseconds
      }

      // Another code gets its own answer, also when it is the same answer.
      if (isGiven && codesTriedAgain > 0) {
        answer.setValue(0)
      }

      const playing = Animated.timing(answer, {
        toValue: Number(isGiven),
        duration: duration * timeScale,
        easing: Easing.linear,
        useNativeDriver: canUseNativeDriver(),
      })

      playing.start()

      return function stopPlaying() {
        playing.stop()
      }
    },
    [
      answer,
      codesTriedAgain,
      isGiven,
      milliseconds,
      millisecondsBack,
      timeScale,
    ],
  )

  return answer
}

// A light runs through the boxes from the first to the last. It lifts each
// character as it passes and leaves the box marked.
export function readSlotLight(
  rightAnswer: Animated.Value,
  { index, slotCount }: SlotInCode,
) {
  const arrivesAt = (index / slotCount) * LIGHT_PART
  const brightestAt = arrivesAt + 0.12
  const passedAt = arrivesAt + 0.34

  return {
    edge: {
      opacity: rightAnswer.interpolate({
        inputRange: [arrivesAt, brightestAt],
        outputRange: [0, 1],
        extrapolate: 'clamp',
      }),
    },
    glow: {
      opacity: rightAnswer.interpolate({
        inputRange: [arrivesAt, brightestAt, passedAt],
        outputRange: [0, 0.5, 0.12],
        extrapolate: 'clamp',
      }),
    },
    character: {
      transform: [
        {
          translateY: rightAnswer.interpolate({
            inputRange: [arrivesAt, brightestAt, passedAt],
            outputRange: [0, -4, 0],
            extrapolate: 'clamp',
          }),
        },
      ],
    },
  }
}

// The sign at the end of the code comes when the light, or the shake, is done.
export function readSignPop(answer: Animated.Value) {
  return {
    opacity: answer.interpolate({
      inputRange: [SIGN_START, 0.85],
      outputRange: [0, 1],
      extrapolate: 'clamp',
    }),
    transform: [
      {
        scale: answer.interpolate({
          inputRange: [SIGN_START, 1],
          outputRange: [0.4, 1],
          extrapolate: 'clamp',
        }),
      },
    ],
  }
}

// The code shakes its head once.
export function readShake(wrongAnswer: Animated.Value) {
  return {
    transform: [
      {
        translateX: wrongAnswer.interpolate({
          inputRange: [0, 0.18, 0.42, 0.66, 0.86, 1],
          outputRange: [0, -7, 6, -4, 2, 0],
        }),
      },
    ],
  }
}

// The part of the movement in which the light sets off from box to box.
const LIGHT_PART = 0.6
const SIGN_START = 0.65
