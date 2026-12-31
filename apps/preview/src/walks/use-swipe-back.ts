import { type RefObject, useEffect, useEffectEvent, useRef } from 'react'
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  type ViewInstance,
} from 'react-native'
import { canUseNativeDriver } from 'touchmade/parts/native-driver'

import type { MovesLike, ScreenMotion } from './screen-movements'

interface SwipeBackQuestion {
  screen: RefObject<ViewInstance | null>
  motion: ScreenMotion
  movesLike: MovesLike
  isRightToLeft: boolean
  // Says whether the screen left. Without it, the screen can't be pulled away.
  onSwipeBack: (() => boolean) | undefined
}

// Parts of the screen's width.
const EDGE = 0.09
const FAR_ENOUGH = 0.4
const FAR_ENOUGH_WHEN_FAST = 0.12
const SMALLEST_ON_ANDROID = 0.6
const FAST_MILLISECONDS = 260
const LEAST_PULL = 6

// Pull the screen away from its edge, and it goes back where it came from. On an
// iPhone the screen follows the finger. On Android it shrinks and shows what is
// below. In a browser, its own back button does this.
export function useSwipeBack({
  screen,
  motion,
  movesLike,
  isRightToLeft,
  onSwipeBack,
}: SwipeBackQuestion) {
  const touch = useRef({ x: 0, y: 0, time: 0 })
  // On a page the phone can be drawn smaller, so its real place is measured.
  const place = useRef({ left: 0, width: 1 })
  const isPulled = useRef(false)
  const canPull = onSwipeBack != null && movesLike != 'web'

  // How much of the screen was pulled away, from 0 to 1.
  function readPulledPart({ nativeEvent }: GestureResponderEvent) {
    let distance = nativeEvent.pageX - touch.current.x

    if (isRightToLeft) {
      distance = -distance
    }

    return Math.min(1, Math.max(0, distance / place.current.width))
  }

  function startsAtEdge() {
    const { left, width } = place.current
    let fromEdge = touch.current.x - left

    if (isRightToLeft) {
      fromEdge = left + width - touch.current.x
    }

    return fromEdge >= 0 && fromEdge < width * EDGE
  }

  function stay() {
    Animated.parallel([
      Animated.spring(motion.presence, {
        toValue: 1,
        bounciness: 0,
        useNativeDriver: canUseNativeDriver(),
      }),
      Animated.spring(motion.pulled, {
        toValue: 0,
        bounciness: 0,
        useNativeDriver: canUseNativeDriver(),
      }),
    ]).start()
  }

  const stopPulling = useEffectEvent(function stopPulling() {
    if (isPulled.current) {
      isPulled.current = false
      stay()
    }
  })

  // Another screen can take over while a finger still pulls this one.
  useEffect(
    function followCanPull() {
      if (canPull == false) {
        stopPulling()
      }
    },
    [canPull],
  )

  return {
    onStartShouldSetResponderCapture({ nativeEvent }: GestureResponderEvent) {
      touch.current = {
        x: nativeEvent.pageX,
        y: nativeEvent.pageY,
        time: Date.now(),
      }

      screen.current?.measureInWindow(function remember(left, _top, width) {
        place.current = { left, width: Math.max(1, width) }
      })

      return false
    },

    onMoveShouldSetResponderCapture(moved: GestureResponderEvent) {
      if (canPull == false || startsAtEdge() == false) {
        return false
      }

      const across = Math.abs(moved.nativeEvent.pageX - touch.current.x)
      const down = Math.abs(moved.nativeEvent.pageY - touch.current.y)

      return across > LEAST_PULL && across > down && readPulledPart(moved) > 0
    },

    onResponderMove(moved: GestureResponderEvent) {
      if (canPull == false) {
        return
      }

      const pulledPart = readPulledPart(moved)

      isPulled.current = true

      if (movesLike == 'iphone') {
        motion.presence.setValue(1 - pulledPart)
        return
      }

      const shrunkPart = Math.min(1, pulledPart / SMALLEST_ON_ANDROID)

      motion.pulled.setValue(shrinkCurve(shrunkPart))
    },

    onResponderRelease(released: GestureResponderEvent) {
      isPulled.current = false

      const pulledPart = readPulledPart(released)
      const isFast = Date.now() - touch.current.time < FAST_MILLISECONDS
      const isFarEnough =
        pulledPart > FAR_ENOUGH || (isFast && pulledPart > FAR_ENOUGH_WHEN_FAST)

      const hasLeft = isFarEnough && onSwipeBack?.() == true

      if (hasLeft == false) {
        stay()
      }
    },

    onResponderTerminate: stay,

    onResponderTerminationRequest() {
      return false
    },
  }
}

// Shrinks most at first, so a finger feels at once that the screen answers.
const shrinkCurve = Easing.out(Easing.cubic)
