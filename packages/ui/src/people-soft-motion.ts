import { useEffect, useState } from 'react'
import { Animated, Easing } from 'react-native'

import { canUseNativeDriver } from './native-driver'
import { useReducedMotion } from './use-reduced-motion'

interface Move {
  toValue: number
  duration: number
  // How long it stays there, in milliseconds.
  rest: number
}

export interface LiveMotion {
  // Each goes from 0 to 1, except sway and gaze: those go from -1 to 1.
  breath: Animated.Value
  sway: Animated.Value
  nod: Animated.Value
  gaze: Animated.Value
  closedEyes: Animated.Value
  openMouth: Animated.Value
  narrowMouth: Animated.Value
}

const CLOSE_MILLISECONDS = 70
const SYLLABLES_BEFORE_A_BREATH = 9

// She breathes, blinks and looks around, and every pause has another length,
// so nobody sees a loop.
export function useLiveMotion(isTalking: boolean): LiveMotion {
  const isMotionReduced = useReducedMotion()
  const [motion] = useState(createMotion)

  useEffect(
    function live() {
      if (isMotionReduced) {
        return undefined
      }

      const stopBreathing = wander(motion.breath, createBreaths())
      const stopSwaying = wander(motion.sway, pickSway)
      const stopNodding = wander(motion.nod, pickNod)
      const stopLooking = wander(motion.gaze, createGlances())
      const stopBlinking = wander(motion.closedEyes, createBlinks())

      return function standStill() {
        stopBreathing()
        stopSwaying()
        stopNodding()
        stopLooking()
        stopBlinking()
      }
    },
    [isMotionReduced, motion],
  )

  useEffect(
    function talk() {
      if (isMotionReduced || isTalking == false) {
        const closing = Animated.timing(motion.openMouth, {
          toValue: 0,
          duration: 160,
          useNativeDriver: canUseNativeDriver(),
        })

        closing.start()

        return undefined
      }

      const stopOpening = wander(motion.openMouth, createSyllables())
      const stopNarrowing = wander(motion.narrowMouth, pickMouthWidth)

      return function fallSilent() {
        stopOpening()
        stopNarrowing()
      }
    },
    [isMotionReduced, isTalking, motion],
  )

  return motion
}

// Only the blink, for a face in a list.
export function useBlink(): Animated.Value {
  const isMotionReduced = useReducedMotion()
  const [closedEyes] = useState(function createClosedEyes() {
    return new Animated.Value(0)
  })

  useEffect(
    function blinkNowAndThen() {
      if (isMotionReduced) {
        return undefined
      }

      return wander(closedEyes, createBlinks())
    },
    [closedEyes, isMotionReduced],
  )

  return closedEyes
}

// A lid is there or it isn't. Fading it would show the eye through the skin.
export function showHalfClosedEyes(closedEyes: Animated.Value) {
  return closedEyes.interpolate({
    inputRange: [0, 0.2, 0.21, 1],
    outputRange: [0, 0, 1, 1],
  })
}

export function showClosedEyes(closedEyes: Animated.Value) {
  return closedEyes.interpolate({
    inputRange: [0, 0.6, 0.61, 1],
    outputRange: [0, 0, 1, 1],
  })
}

function createMotion(): LiveMotion {
  return {
    breath: new Animated.Value(0),
    sway: new Animated.Value(0),
    nod: new Animated.Value(0),
    gaze: new Animated.Value(0),
    closedEyes: new Animated.Value(0),
    openMouth: new Animated.Value(0),
    narrowMouth: new Animated.Value(0),
  }
}

// Goes from move to move until it is stopped.
function wander(value: Animated.Value, pickMove: () => Move) {
  let isStopped = false

  function goOn() {
    if (isStopped) {
      return
    }

    const { toValue, duration, rest } = pickMove()

    Animated.sequence([
      Animated.timing(value, {
        toValue,
        duration,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: canUseNativeDriver(),
      }),
      Animated.delay(rest),
    ]).start(function continueWhenDone({ finished }) {
      if (finished) {
        goOn()
      }
    })
  }

  goOn()

  return function stop() {
    isStopped = true
    value.stopAnimation()
  }
}

function pickBetween(least: number, most: number): number {
  return least + Math.random() * (most - least)
}

function createBreaths() {
  let isFull = false

  return function pickBreath(): Move {
    isFull = isFull == false

    if (isFull) {
      return {
        toValue: pickBetween(0.75, 1),
        duration: pickBetween(1400, 1900),
        rest: pickBetween(60, 240),
      }
    }

    return {
      toValue: 0,
      duration: pickBetween(1900, 2700),
      rest: pickBetween(150, 700),
    }
  }
}

function pickSway(): Move {
  return {
    toValue: pickBetween(-1, 1),
    duration: pickBetween(1300, 2900),
    rest: pickBetween(100, 1500),
  }
}

function pickNod(): Move {
  return {
    toValue: pickBetween(0, 1),
    duration: pickBetween(500, 1500),
    rest: pickBetween(80, 1100),
  }
}

// Mostly at you, and now and then for a moment to the side.
function createGlances() {
  let isAway = true

  return function pickGlance(): Move {
    isAway = isAway == false

    if (isAway) {
      return {
        toValue: pickBetween(-1, 1),
        duration: 110,
        rest: pickBetween(500, 1500),
      }
    }

    return { toValue: 0, duration: 110, rest: pickBetween(1900, 5200) }
  }
}

function createBlinks() {
  let isClosed = true

  return function pickBlink(): Move {
    isClosed = isClosed == false

    if (isClosed) {
      return { toValue: 1, duration: CLOSE_MILLISECONDS, rest: 45 }
    }

    return { toValue: 0, duration: 120, rest: pickBetween(1900, 6200) }
  }
}

function createSyllables() {
  let saidSyllables = 0
  let isOpen = false

  return function pickSyllable(): Move {
    isOpen = isOpen == false

    if (isOpen) {
      return {
        toValue: pickBetween(0.22, 0.85),
        duration: pickBetween(80, 130),
        rest: pickBetween(0, 60),
      }
    }

    saidSyllables += 1

    if (saidSyllables % SYLLABLES_BEFORE_A_BREATH == 0) {
      return { toValue: 0, duration: 150, rest: pickBetween(260, 620) }
    }

    return {
      toValue: pickBetween(0, 0.2),
      duration: pickBetween(80, 130),
      rest: pickBetween(0, 40),
    }
  }
}

function pickMouthWidth(): Move {
  return {
    toValue: pickBetween(0, 1),
    duration: pickBetween(140, 260),
    rest: pickBetween(0, 160),
  }
}
