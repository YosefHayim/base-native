import { useEffect } from 'react'
import { Animated, Easing } from 'react-native'

import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion, useTimeScale } from '../../hooks/use-reduced-motion'
import { RatingStar, type RatingStarProps } from './star'

// A new one each time somebody rates, also with the same number of stars.
export interface GivenRating {
  rating: number
}

interface SwellingStarProps extends RatingStarProps {
  starIndex: number
  isUnderFinger: boolean
  // Null until somebody rates.
  givenRating: GivenRating | null
}

// A star to rate with. It swells under a finger or the mouse, and answers when
// somebody rates.
export function SwellingStar({
  starIndex,
  isUnderFinger,
  givenRating,
  ...star
}: SwellingStarProps) {
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const fingerScale = useAnimatedValue(RESTING_SCALE)
  const answerScale = useAnimatedValue(RESTING_SCALE)

  useEffect(
    function swellUnderFinger() {
      if (isMotionReduced) {
        fingerScale.setValue(RESTING_SCALE)
        return
      }

      const swelling = Animated.spring(fingerScale, {
        toValue: pickFingerScale(isUnderFinger),
        speed: 40,
        bounciness: 10,
        useNativeDriver: canUseNativeDriver(),
      })

      swelling.start()
    },
    [isMotionReduced, isUnderFinger, fingerScale],
  )

  // The given stars answer one after the other. Stars that are taken back all
  // dip together.
  useEffect(
    function answerToRating() {
      if (givenRating == null || isMotionReduced) {
        return
      }

      const isTakenBack = givenRating.rating == 0

      if (isTakenBack == false && starIndex >= givenRating.rating) {
        return
      }

      const answering = Animated.sequence([
        Animated.delay(readAnswerDelay(isTakenBack, starIndex) * timeScale),
        Animated.timing(answerScale, {
          toValue: pickAnswerScale(isTakenBack),
          duration: 110 * timeScale,
          easing: Easing.out(Easing.quad),
          useNativeDriver: canUseNativeDriver(),
        }),
        Animated.timing(answerScale, {
          toValue: RESTING_SCALE,
          duration: 200 * timeScale,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: canUseNativeDriver(),
        }),
      ])

      answering.start()

      return function stopAnswering() {
        answering.stop()
        answerScale.setValue(RESTING_SCALE)
      }
    },
    [answerScale, givenRating, isMotionReduced, starIndex, timeScale],
  )

  return (
    <Animated.View
      pointerEvents="none"
      style={{ transform: [{ scale: fingerScale }, { scale: answerScale }] }}
    >
      <RatingStar {...star} />
    </Animated.View>
  )
}

const RESTING_SCALE = 1
const FINGER_SCALE = 1.25
const GIVEN_SCALE = 1.3
const TAKEN_BACK_SCALE = 0.75
const MILLISECONDS_BETWEEN_STARS = 50

function pickFingerScale(isUnderFinger: boolean) {
  if (isUnderFinger) {
    return FINGER_SCALE
  }

  return RESTING_SCALE
}

function readAnswerDelay(isTakenBack: boolean, starIndex: number) {
  if (isTakenBack) {
    return 0
  }

  return starIndex * MILLISECONDS_BETWEEN_STARS
}

function pickAnswerScale(isTakenBack: boolean) {
  if (isTakenBack) {
    return TAKEN_BACK_SCALE
  }

  return GIVEN_SCALE
}
