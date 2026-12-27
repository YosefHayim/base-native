import { useEffect, useState } from 'react'
import { Animated, Easing } from 'react-native'

import { canUseNativeDriver } from './native-driver'
import type { SpokenSound } from './people-cut-speech'
import { useReducedMotion } from './use-reduced-motion'

const CLOSE_MILLISECONDS = 70
const OPEN_MILLISECONDS = 110
const BREATH_MILLISECONDS = 2100
const TURN_MILLISECONDS = 1500
const GLANCE_MILLISECONDS = 115

// How far the lids are down, from 0 to 1. Uneven pauses, so people in a list
// never blink together.
export function useBlinking(): Animated.Value {
  const isMotionReduced = useReducedMotion()
  const [closedness] = useState(function createClosedness() {
    return new Animated.Value(0)
  })

  useEffect(
    function blinkNowAndThen() {
      if (isMotionReduced) {
        return undefined
      }

      let nextBlink = setTimeout(blink, pickBetween(2300, 6500))

      function blink() {
        const blinking = Animated.sequence([
          moveTo(closedness, 1, CLOSE_MILLISECONDS),
          Animated.delay(CLOSE_MILLISECONDS),
          moveTo(closedness, 0, OPEN_MILLISECONDS),
        ])

        blinking.start()
        nextBlink = setTimeout(blink, pickBetween(2300, 6500))
      }

      return function stopBlinking() {
        clearTimeout(nextBlink)
        closedness.setValue(0)
      }
    },
    [isMotionReduced, closedness],
  )

  return closedness
}

export interface LivePose {
  // From 0 to 1.
  breath: Animated.Value
  // From -1 to 1.
  turn: Animated.Value
  gaze: Animated.Value
}

// Breath, small turns of the head and looks to the side. Each has its own
// uneven clock, so together they never repeat.
export function useLivePose(): LivePose {
  const isMotionReduced = useReducedMotion()
  const [pose] = useState(function createPose() {
    return {
      breath: new Animated.Value(0),
      turn: new Animated.Value(0),
      gaze: new Animated.Value(0),
    }
  })

  useEffect(
    function live() {
      if (isMotionReduced) {
        return undefined
      }

      const breathing = Animated.loop(
        Animated.sequence([
          moveTo(pose.breath, 1, BREATH_MILLISECONDS),
          moveTo(pose.breath, 0, BREATH_MILLISECONDS * 1.3),
        ]),
      )
      let nextTurn = setTimeout(turnHead, 1200)
      let nextGlance = setTimeout(lookAside, 3800)

      breathing.start()

      function turnHead() {
        const turning = moveTo(pose.turn, pickBetween(-1, 1), TURN_MILLISECONDS)

        turning.start()
        nextTurn = setTimeout(turnHead, pickBetween(1700, 4300))
      }

      function lookAside() {
        const glance = moveTo(
          pose.gaze,
          pickBetween(-1, 1),
          GLANCE_MILLISECONDS,
        )

        glance.start()
        nextGlance = setTimeout(lookBack, pickBetween(700, 1600))
      }

      function lookBack() {
        const glance = moveTo(pose.gaze, 0, GLANCE_MILLISECONDS)

        glance.start()
        nextGlance = setTimeout(lookAside, pickBetween(4200, 9400))
      }

      return function rest() {
        breathing.stop()
        clearTimeout(nextTurn)
        clearTimeout(nextGlance)
        pose.gaze.setValue(0)
      }
    },
    [isMotionReduced, pose],
  )

  return pose
}

const FEWEST_SOUNDS = 7
const MOST_SOUNDS = 24

// A sound that is said more often stands here more often.
const SOUNDS: readonly SpokenSound[] = [
  'small',
  'small',
  'small',
  'open',
  'none',
  'none',
  'round',
]

// Sentences of uneven length with uneven pauses, so nobody sees a loop.
export function useSpokenSound(isTalking: boolean): SpokenSound {
  const isMotionReduced = useReducedMotion()
  const [sound, setSound] = useState<SpokenSound>('none')
  const isSilent = isMotionReduced || isTalking == false

  useEffect(
    function talk() {
      if (isSilent) {
        return undefined
      }

      let soundsLeft = pickBetween(FEWEST_SOUNDS, MOST_SOUNDS)
      let nextSound = setTimeout(saySound, 200)

      function saySound() {
        if (soundsLeft < 1) {
          soundsLeft = pickBetween(FEWEST_SOUNDS, MOST_SOUNDS)
          setSound('none')
          nextSound = setTimeout(saySound, pickBetween(500, 1400))

          return
        }

        soundsLeft -= 1
        setSound(pickNextSound)
        nextSound = setTimeout(saySound, pickBetween(85, 165))
      }

      return function stopTalking() {
        clearTimeout(nextSound)
      }
    },
    [isSilent],
  )

  if (isSilent) {
    return 'none'
  }

  return sound
}

function pickNextSound(sound: SpokenSound): SpokenSound {
  const otherSounds = SOUNDS.filter(function isAnother(candidate) {
    return candidate != sound
  })
  const place = Math.floor(Math.random() * otherSounds.length)

  return otherSounds[place] ?? 'small'
}

function moveTo(value: Animated.Value, place: number, milliseconds: number) {
  return Animated.timing(value, {
    toValue: place,
    duration: milliseconds,
    easing: Easing.inOut(Easing.sin),
    useNativeDriver: canUseNativeDriver(),
  })
}

function pickBetween(least: number, most: number): number {
  return least + Math.random() * (most - least)
}
