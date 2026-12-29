import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Animated, Easing } from 'react-native'

import { canUseNativeDriver } from './native-driver'
import { useFadeScale, useTimeScale } from './use-reduced-motion'
import {
  feelPull,
  readGapOfWait,
  readRestingGap,
  type WaitingShutterStatus,
} from './waiting-shutter-lift'

interface ShutterMovement {
  status: WaitingShutterStatus
  seconds: number
  passedSeconds: number
  // While a hand holds the shutter, nothing else moves it.
  isHeld: boolean
}

export function useShutterMovement({
  status,
  seconds,
  passedSeconds,
  isHeld,
}: ShutterMovement) {
  const timeScale = useTimeScale()
  const fadeScale = useFadeScale()
  const isStill = timeScale == 0

  const [firstGap] = useState(function readFirstGap() {
    return readRestingGap(status)
  })
  const [gap] = useState(function createGap() {
    return new Animated.Value(firstGap)
  })
  const [cover] = useState(function createCover() {
    return new Animated.Value(readCoverOpacity(status))
  })
  const [signLean] = useState(function createSignLean() {
    return new Animated.Value(0)
  })
  const shownStatus = useRef(status)
  const gapAtStart = useRef(firstGap)

  useEffect(
    function liftDuringWait() {
      if (status != 'waiting' || isHeld) {
        return
      }

      // With less motion it stands still, and only the seconds count.
      if (isStill) {
        gap.setValue(readRestingGap('waiting'))
        return
      }

      const nextGap = readGapOfWait({
        seconds,
        passedSeconds: passedSeconds + 1,
      })
      const lift = Animated.timing(gap, {
        toValue: nextGap,
        duration: 1000,
        easing: Easing.linear,
        useNativeDriver: canUseNativeDriver(),
      })

      lift.start()

      return function stopLift() {
        lift.stop()
      }
    },
    [gap, isHeld, isStill, passedSeconds, seconds, status],
  )

  // The bang of the shutter goes through the chains into the sign.
  const swingSign = useEffectEvent(function swingSign() {
    signLean.setValue(1)

    const swing = Animated.spring(signLean, {
      toValue: 0,
      stiffness: 180,
      damping: 5,
      mass: 1,
      useNativeDriver: canUseNativeDriver(),
    })

    swing.start()
  })

  useEffect(
    function rollUpOrDown() {
      const hasChanged = shownStatus.current != status

      shownStatus.current = status

      if (status == 'waiting' || hasChanged == false) {
        return
      }

      // With less motion an opening shutter only fades away.
      if (isStill) {
        if (status == 'shut') {
          gap.setValue(0)
        }

        return
      }

      const roll = Animated.timing(gap, {
        toValue: readRestingGap(status),
        duration: ROLL_MILLISECONDS[status] * timeScale,
        easing: ROLL_EASING[status],
        useNativeDriver: canUseNativeDriver(),
      })

      roll.start()

      if (status == 'shut') {
        swingSign()
      }

      return function stopRoll() {
        roll.stop()
      }
    },
    [gap, isStill, status, timeScale],
  )

  useEffect(
    function fadeCover() {
      // A moving shutter is solid until it is nearly up. What fades then is only
      // the shadow under its bar.
      let delay = 0

      if (isStill == false && status == 'open') {
        delay = (ROLL_MILLISECONDS.open - FADE_MILLISECONDS) * timeScale
      }

      if (isStill == false && status != 'open') {
        cover.setValue(1)
      }

      const fade = Animated.timing(cover, {
        toValue: readCoverOpacity(status),
        delay,
        duration: FADE_MILLISECONDS * fadeScale,
        useNativeDriver: canUseNativeDriver(),
      })

      fade.start()

      return function stopFade() {
        fade.stop()
      }
    },
    [cover, fadeScale, isStill, status, timeScale],
  )

  function hold() {
    gap.stopAnimation(function rememberGap(currentGap) {
      gapAtStart.current = currentGap
    })
  }

  // How far the finger went down, as a share of the height.
  function pull(movedDown: number) {
    gap.setValue(feelPull({ gapAtStart: gapAtStart.current, movedDown }))
  }

  function fallBack(onRest: () => void) {
    if (isStill) {
      gap.setValue(gapAtStart.current)
      onRest()
      return
    }

    const fall = Animated.spring(gap, {
      toValue: gapAtStart.current,
      stiffness: 320,
      damping: 16,
      mass: 1,
      useNativeDriver: canUseNativeDriver(),
    })

    // Caught again while it falls, it is still in the hand.
    fall.start(function endFall({ finished }) {
      if (finished) {
        onRest()
      }
    })
  }

  return { firstGap, gap, cover, signLean, hold, pull, fallBack }
}

function readCoverOpacity(status: WaitingShutterStatus): number {
  if (status == 'open') {
    return 0
  }

  return 1
}

const ROLL_MILLISECONDS = { open: 760, shut: 520 }
const FADE_MILLISECONDS = 200

const ROLL_EASING = {
  open: Easing.bezier(0.5, 0, 0.2, 1),
  // Metal on the floor: it bounces once or twice before it lies still.
  shut: Easing.bounce,
}
