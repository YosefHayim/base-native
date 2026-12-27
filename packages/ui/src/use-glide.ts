import { useEffect, useRef, useState } from 'react'
import { Animated, Easing } from 'react-native'

import { useReducedMotion } from './use-reduced-motion'

interface GlideMove<Drawing> {
  // What the very first frame shows.
  start: Drawing
  target: Drawing
  mix: (change: GlideChange<Drawing>) => Drawing
  ready?: boolean
}

export interface GlideChange<Drawing> {
  from: Drawing
  to: Drawing
  share: number
}

export type AmountsChange = GlideChange<readonly number[]>

export const CHANGE_MILLISECONDS = 350
export const glideEase = Easing.bezier(0.3, 0, 0.2, 1)

const DRAW_IN_MILLISECONDS = 600

// A screen that shows 120 pictures a second would redraw twice as often as
// anybody can see.
const SHORTEST_PAUSE_MILLISECONDS = 12

// Moves a drawing from what is on the screen now to what it should show.
export function useGlide<Drawing>({
  start,
  target,
  mix,
  ready = true,
}: GlideMove<Drawing>): Drawing {
  const isMotionReduced = useReducedMotion()
  const steadyTarget = useSteadyTarget(target)
  const [shown, setShown] = useState(start)
  const onScreen = useRef(start)
  const hasStarted = useRef(false)
  const [progress] = useState(function createProgress() {
    return new Animated.Value(0)
  })

  useEffect(
    function glideToTarget() {
      if (ready == false) {
        return
      }

      const from = onScreen.current

      if (JSON.stringify(from) == JSON.stringify(steadyTarget)) {
        hasStarted.current = true
        return
      }

      let lastDrawnAt = 0
      let milliseconds = CHANGE_MILLISECONDS

      if (hasStarted.current == false) {
        milliseconds = DRAW_IN_MILLISECONDS
      }

      if (isMotionReduced) {
        milliseconds = 0
      }

      function show(drawing: Drawing) {
        onScreen.current = drawing
        setShown(drawing)
      }

      progress.setValue(0)

      const listener = progress.addListener(function drawBetween({ value }) {
        const now = Date.now()

        if (now - lastDrawnAt < SHORTEST_PAUSE_MILLISECONDS) {
          return
        }

        lastDrawnAt = now
        hasStarted.current = true
        show(mix({ from, to: steadyTarget, share: value }))
      })

      const glide = Animated.timing(progress, {
        toValue: 1,
        duration: milliseconds,
        easing: glideEase,
        useNativeDriver: false,
      })

      glide.start(function endOnTarget({ finished }) {
        if (finished) {
          hasStarted.current = true
          show(steadyTarget)
        }
      })

      return function stopGlide() {
        progress.removeListener(listener)
        glide.stop()
      }
    },
    [ready, steadyTarget, isMotionReduced, mix, progress],
  )

  if (isMotionReduced) {
    return target
  }

  return shown
}

// Apps often write their numbers inside the component, so every render brings a
// new list. Only other numbers may start a movement.
function useSteadyTarget<Drawing>(target: Drawing): Drawing {
  const [steadyTarget, setSteadyTarget] = useState(target)

  if (JSON.stringify(steadyTarget) == JSON.stringify(target)) {
    return steadyTarget
  }

  setSteadyTarget(target)

  return target
}

export function mixNumbers({ from, to, share }: GlideChange<number>): number {
  return from + (to - from) * share
}

// A longer list shrinks its last amounts to nothing, a new amount grows from it.
export function mixAmounts({ from, to, share }: AmountsChange): number[] {
  const longest = Math.max(from.length, to.length)
  const places = Array.from({ length: longest }).keys()

  return Array.from(places, function mixPlace(place) {
    return mixNumbers({ from: from[place] ?? 0, to: to[place] ?? 0, share })
  })
}

export function listZeros(amounts: readonly number[]): number[] {
  return amounts.map(function startAtNothing() {
    return 0
  })
}
