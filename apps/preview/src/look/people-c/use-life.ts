import { useEffect, useState } from 'react'
import { Animated, Easing } from 'react-native'
import { canUseNativeDriver } from 'touchmade/native-driver'
import { useReducedMotion } from 'touchmade/use-reduced-motion'

export interface Life {
  // From 0, breathed out, to 1.
  breath: Animated.Value
  // From -1 to 1, slow and never twice the same.
  lean: Animated.Value
  nod: Animated.Value
  // From -1, to the window, to 1.
  gaze: Animated.Value
  // From 1, open, to 0.
  openness: Animated.Value
  // From 0, a closed mouth, to 1.
  voice: Animated.Value
}

interface Move {
  to: number
  milliseconds: number
  wait?: number
}

const BREATH_MILLISECONDS = 2100

// Everything that moves on a person in a call. With less motion it all stands
// still, with open eyes and a closed mouth.
export function useLife(isTalking: boolean): Life {
  const isMotionReduced = useReducedMotion()
  const [life] = useState(createLife)

  useEffect(
    function live() {
      if (isMotionReduced) {
        return undefined
      }

      const endings = [
        keepMoving(life.breath, listBreathMoves),
        keepMoving(life.lean, listLeanMoves),
        keepMoving(life.nod, listLeanMoves),
        keepMoving(life.gaze, listGazeMoves),
        keepMoving(life.openness, listBlinkMoves),
      ]

      return function rest() {
        for (const end of endings) {
          end()
        }

        life.openness.setValue(1)
        life.gaze.setValue(0)
      }
    },
    [isMotionReduced, life],
  )

  useEffect(
    function talk() {
      if (isMotionReduced || isTalking == false) {
        return undefined
      }

      const stopTalking = keepMoving(life.voice, listVoiceMoves)

      return function closeMouth() {
        stopTalking()
        life.voice.setValue(0)
      }
    },
    [isMotionReduced, isTalking, life],
  )

  return life
}

// Only the blinking, for a portrait that is no video.
export function useBlinking(): Animated.Value {
  const isMotionReduced = useReducedMotion()
  const [openness] = useState(function openEyes() {
    return new Animated.Value(1)
  })

  useEffect(
    function blinkNowAndThen() {
      if (isMotionReduced) {
        return undefined
      }

      const stopBlinking = keepMoving(openness, listBlinkMoves)

      return function openAgain() {
        stopBlinking()
        openness.setValue(1)
      }
    },
    [isMotionReduced, openness],
  )

  return openness
}

// The open eyes get flat and make place for the closed lids.
export function readBlinkLooks(openness: Animated.Value) {
  return {
    eyesHeight: openness.interpolate({
      inputRange: [0, 1],
      outputRange: [0.1, 1],
    }),
    eyesOpacity: openness.interpolate({
      inputRange: [0.15, 0.4],
      outputRange: [0, 1],
      extrapolate: 'clamp',
    }),
    lidsOpacity: openness.interpolate({
      inputRange: [0.15, 0.4],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    }),
  }
}

function createLife(): Life {
  return {
    breath: new Animated.Value(0),
    lean: new Animated.Value(0),
    nod: new Animated.Value(0),
    gaze: new Animated.Value(0),
    openness: new Animated.Value(1),
    voice: new Animated.Value(0),
  }
}

// Plays a few moves and then asks for the next ones, so nobody finds a loop.
function keepMoving(value: Animated.Value, listNextMoves: () => Move[]) {
  let hasEnded = false
  let moving: Animated.CompositeAnimation | undefined

  function moveOn() {
    if (hasEnded) {
      return
    }

    const steps = listNextMoves().map(function describeStep(move) {
      return Animated.timing(value, {
        toValue: move.to,
        duration: move.milliseconds,
        delay: move.wait ?? 0,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: canUseNativeDriver(),
      })
    })

    moving = Animated.sequence(steps)

    moving.start(function goOnWhenFinished({ finished }) {
      if (finished) {
        moveOn()
      }
    })
  }

  moveOn()

  return function end() {
    hasEnded = true
    moving?.stop()
  }
}

function pickBetween(least: number, most: number): number {
  return least + Math.random() * (most - least)
}

function listBreathMoves(): Move[] {
  return [
    { to: 1, milliseconds: BREATH_MILLISECONDS },
    {
      to: 0,
      milliseconds: BREATH_MILLISECONDS * 1.25,
      wait: pickBetween(80, 420),
    },
  ]
}

function listLeanMoves(): Move[] {
  return [
    {
      to: pickBetween(-1, 1),
      milliseconds: pickBetween(1300, 2900),
      wait: pickBetween(0, 1100),
    },
  ]
}

// Eyes jump. Most of the time they are on you.
function listGazeMoves(): Move[] {
  const side = pickBetween(-1, 1)

  return [
    { to: side, milliseconds: 110, wait: pickBetween(2600, 6200) },
    { to: 0, milliseconds: 120, wait: pickBetween(500, 1500) },
  ]
}

function listBlinkMoves(): Move[] {
  const blink: Move[] = [
    { to: 0, milliseconds: 80, wait: pickBetween(1900, 5600) },
    { to: 1, milliseconds: 150, wait: 40 },
  ]

  // Now and then twice in a row, as people do.
  if (Math.random() < 0.18) {
    blink.push({ to: 0, milliseconds: 80, wait: 120 })
    blink.push({ to: 1, milliseconds: 150, wait: 30 })
  }

  return blink
}

// One sentence of uneven syllables, and then she listens.
function listVoiceMoves(): Move[] {
  const syllableCount = Math.round(pickBetween(6, 17))
  const sentence: Move[] = []

  for (const syllable of new Array(syllableCount).keys()) {
    let loudest = 0.62

    if (syllable % 3 == 0) {
      loudest = 1
    }

    sentence.push({
      to: pickBetween(0.35, loudest),
      milliseconds: pickBetween(80, 130),
    })
    sentence.push({
      to: pickBetween(0, 0.28),
      milliseconds: pickBetween(80, 150),
      wait: pickBetween(0, 40),
    })
  }

  sentence.push({ to: 0, milliseconds: 170 })
  sentence.push({ to: 0, milliseconds: 60, wait: pickBetween(900, 2600) })

  return sentence
}
