import { useEffect, useEffectEvent, useState } from 'react'
import { Animated, Easing } from 'react-native'

import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useFadeScale } from '../../hooks/use-reduced-motion'

interface GlowPlan {
  active: boolean
  // Goes around one time each time `active` turns on.
  once: boolean
  roundMilliseconds: number
  onFinish: (() => void) | undefined
}

interface Round {
  wasActive: boolean
  isOver: boolean
}

// Whether the light is there. It comes and goes softly, and runs on while it
// goes, so work that ends never stops it in the middle of its way.
export function useGlow({
  active,
  once,
  roundMilliseconds,
  onFinish,
}: GlowPlan) {
  const fadeScale = useFadeScale()
  const [round, setRound] = useState<Round>({
    wasActive: active,
    isOver: false,
  })

  if (round.wasActive != active) {
    setRound({ wasActive: active, isOver: false })
  }

  const isShown = active && round.isOver == false
  const [isPresent, setIsPresent] = useState(isShown)
  const opacity = useAnimatedValue(0)

  if (isShown && isPresent == false) {
    setIsPresent(true)
  }

  const tellTheEnd = useEffectEvent(function tellTheEnd() {
    if (onFinish != null) {
      onFinish()
    }
  })

  useEffect(
    function endAfterOneRound() {
      if (once == false || isShown == false) {
        return
      }

      const roundTimer = setTimeout(function endRound() {
        setRound({ wasActive: true, isOver: true })
        tellTheEnd()
      }, roundMilliseconds)

      return function stopWaiting() {
        clearTimeout(roundTimer)
      }
    },
    [isShown, once, roundMilliseconds],
  )

  useEffect(
    function fade() {
      const fading = Animated.timing(opacity, {
        toValue: Number(isShown),
        duration: pickFadeTime(isShown) * fadeScale,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: canUseNativeDriver(),
      })

      fading.start(function forgetWhenGone({ finished }) {
        if (finished && isShown == false) {
          setIsPresent(false)
        }
      })

      return function stopFading() {
        fading.stop()
      }
    },
    [fadeScale, isShown, opacity],
  )

  return { isPresent, opacity }
}

function pickFadeTime(isShown: boolean): number {
  if (isShown) {
    return ARRIVE_MILLISECONDS
  }

  return LEAVE_MILLISECONDS
}

const ARRIVE_MILLISECONDS = 320
const LEAVE_MILLISECONDS = 620
