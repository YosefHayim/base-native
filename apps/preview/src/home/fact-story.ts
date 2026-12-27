import { type Motion, sampleMotion } from 'base-native/illustration-motion'
import { type ReactElement, useEffect, useMemo, useState } from 'react'
import type { Animated } from 'react-native'

import type { DesignChoices } from './design-bar'

// The clock runs from 0 to 1. Every story ends the way it began, so the first
// moment is also the finished picture that rests on the page.
export interface FactStory {
  clock: Animated.Value
  seconds: number
}

export interface FactSceneProps {
  story: FactStory
  choices: DesignChoices
}

export interface FactScene {
  seconds: number
  Picture: (props: FactSceneProps) => ReactElement
}

export function useMotion({ clock, seconds }: FactStory, motion: Motion) {
  return useMemo(
    function followMotion() {
      const { shares, amounts } = sampleMotion(motion, seconds)

      return clock.interpolate({ inputRange: shares, outputRange: amounts })
    },
    [clock, motion, seconds],
  )
}

export function useTurn({ clock, seconds }: FactStory, motion: Motion) {
  return useMemo(
    function followTurn() {
      const { shares, amounts } = sampleMotion(motion, seconds)

      const turns = amounts.map(function writeTurn(degrees) {
        return `${degrees.toFixed(3)}deg`
      })

      return clock.interpolate({ inputRange: shares, outputRange: turns })
    },
    [clock, motion, seconds],
  )
}

// For what changes in steps, such as a word or a switch.
export function useBeat<Beat extends string | number | boolean>(
  { clock, seconds }: FactStory,
  readBeat: (seconds: number) => Beat,
): Beat {
  const [beat, setBeat] = useState(function readFirstBeat() {
    return readBeat(0)
  })

  useEffect(
    function followClock() {
      const follower = clock.addListener(function rememberBeat({ value }) {
        setBeat(readBeat(value * seconds))
      })

      return function stopFollowing() {
        clock.removeListener(follower)
      }
    },
    [clock, readBeat, seconds],
  )

  return beat
}
