import { useEffect, useState } from 'react'
import { Animated, Easing } from 'react-native'

import { canUseNativeDriver } from './native-driver'
import type { SocialButtonStatus } from './social-button'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

interface StatusMoment {
  status: SocialButtonStatus
  statusWithTimeUp: SocialButtonStatus | null
}

// An answer that comes faster than this never shows the waiting at all.
const LOADING_DELAY_MILLISECONDS = 160

const FAILURE_MILLISECONDS = 2600

const WORDS_LEAVE_MILLISECONDS = 90
const ARRIVE_MILLISECONDS = 200

// Light goes out more slowly than words, so an answer grows out of it.
export const LIGHT_LEAVES_MILLISECONDS = 460

// What the button shows now. The app's status arrives a little earlier, and a
// failure leaves by itself.
export function useShownStatus(status: SocialButtonStatus): SocialButtonStatus {
  const [statusWithTimeUp, setStatusWithTimeUp] =
    useState<SocialButtonStatus | null>(null)

  useEffect(
    function waitForStatus() {
      const milliseconds = pickStatusMilliseconds(status)

      const timer = setTimeout(function rememberTimeUp() {
        setStatusWithTimeUp(status)
      }, milliseconds)

      return function stopWaiting() {
        clearTimeout(timer)
        setStatusWithTimeUp(null)
      }
    },
    [status],
  )

  return pickShownStatus({ status, statusWithTimeUp })
}

function pickStatusMilliseconds(status: SocialButtonStatus): number {
  if (status == 'loading') {
    return LOADING_DELAY_MILLISECONDS
  }

  return FAILURE_MILLISECONDS
}

export function pickShownStatus({
  status,
  statusWithTimeUp,
}: StatusMoment): SocialButtonStatus {
  const isTimeUp = status == statusWithTimeUp

  if (status == 'loading' && isTimeUp == false) {
    return 'idle'
  }

  if (status == 'failed' && isTimeUp) {
    return 'idle'
  }

  return status
}

// A second press must not start the same sign-in twice.
export function canPressAgain(status: SocialButtonStatus): boolean {
  return status == 'idle' || status == 'failed'
}

// Fades in and out, and stays on the screen until it is really gone. What
// leaves goes first, so two sets of words are never read through each other.
export function useFade(
  isShown: boolean,
  leaveMilliseconds: number = WORDS_LEAVE_MILLISECONDS,
) {
  const isMotionReduced = useReducedMotion()
  const [isPresent, setIsPresent] = useState(isShown)
  const [opacity] = useState(function createOpacity() {
    return new Animated.Value(Number(isShown))
  })

  if (isShown && isPresent == false) {
    setIsPresent(true)
  }

  useEffect(
    function fade() {
      const timing = pickFadeTiming(isShown, leaveMilliseconds)

      const fading = Animated.timing(opacity, {
        toValue: Number(isShown),
        delay: pickMotionMilliseconds(isMotionReduced, timing.delay),
        duration: pickMotionMilliseconds(isMotionReduced, timing.duration),
        easing: Easing.inOut(Easing.ease),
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
    [isMotionReduced, isShown, leaveMilliseconds, opacity],
  )

  return { isPresent, opacity }
}

function pickFadeTiming(isShown: boolean, leaveMilliseconds: number) {
  if (isShown) {
    return { delay: WORDS_LEAVE_MILLISECONDS, duration: ARRIVE_MILLISECONDS }
  }

  return { delay: 0, duration: leaveMilliseconds }
}
