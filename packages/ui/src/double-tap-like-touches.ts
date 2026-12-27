import { useEffect, useRef, useState } from 'react'
import type { GestureResponderEvent } from 'react-native'

import type { TappedHeart } from './double-tap-like-heart'
import {
  AGAIN_MILLISECONDS,
  isTapAgain,
  type Place,
  pickHeartLean,
  type Tap,
} from './double-tap-like-taps'

interface TapAnswers {
  disabled: boolean
  // Where a heart flies to, or null when it only rises.
  readGoal: () => Place | null
  onSingleTap: () => void
  // Without it there is nothing to wait for: every tap answers at once.
  onDoubleTap: (() => void) | undefined
}

// Tells one tap from two on a flat surface and keeps the hearts that fly.
export function useTappedHearts({
  disabled,
  readGoal,
  onSingleTap,
  onDoubleTap,
}: TapAnswers) {
  const [hearts, setHearts] = useState<readonly TappedHeart[]>([])
  const touchStart = useRef({ pageX: 0, pageY: 0 })
  const lastTap = useRef<Tap | null>(null)
  const heartCount = useRef(0)
  const singleTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const latestSingleTap = useRef(onSingleTap)

  useEffect(function keepLatestAnswer() {
    latestSingleTap.current = onSingleTap
  })

  useEffect(function forgetTapWhenGone() {
    return function stopTimer() {
      clearTimeout(singleTimer.current)
    }
  }, [])

  function takeTap(tap: Tap) {
    if (onDoubleTap == null) {
      onSingleTap()
      return
    }

    const isAgain = isTapAgain(lastTap.current, tap)

    lastTap.current = tap
    clearTimeout(singleTimer.current)

    if (isAgain) {
      addHeart(tap)
      onDoubleTap()
      return
    }

    // A single tap answers a moment later: only then it's sure that no second
    // one follows.
    singleTimer.current = setTimeout(function answerSingleTap() {
      latestSingleTap.current()
    }, AGAIN_MILLISECONDS)
  }

  function addHeart(from: Place) {
    const heart: TappedHeart = {
      id: heartCount.current,
      from,
      goal: readGoal(),
      lean: pickHeartLean(heartCount.current),
    }

    heartCount.current += 1
    setHearts([...hearts, heart])
  }

  function removeHeart(heartId: number) {
    setHearts(function keepOthers(shownHearts) {
      return shownHearts.filter(function isOther(heart) {
        return heart.id != heartId
      })
    })
  }

  function rememberTouch(event: GestureResponderEvent) {
    const { pageX, pageY } = event.nativeEvent

    touchStart.current = { pageX, pageY }
  }

  function endTouch(event: GestureResponderEvent) {
    const { pageX, pageY, locationX, locationY, timestamp } = event.nativeEvent
    const start = touchStart.current
    const moved = Math.hypot(pageX - start.pageX, pageY - start.pageY)

    if (moved < TAP_WOBBLE) {
      takeTap({ x: locationX, y: locationY, time: timestamp })
    }
  }

  function canTakeTouch() {
    return disabled == false
  }

  const touches = {
    onStartShouldSetResponder: canTakeTouch,
    onResponderGrant: rememberTouch,
    onResponderRelease: endTouch,
  }

  return { hearts, touches, removeHeart }
}

const TAP_WOBBLE = 12
