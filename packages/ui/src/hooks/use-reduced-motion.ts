import { useSyncExternalStore } from 'react'
import { AccessibilityInfo } from 'react-native'

import type { MotionSpeed } from '../design/design/design'
import { useDesign } from '../design/design-provider'

// One answer for the whole app, so many controls ask the phone only once.
const sharedMotion = {
  isListening: false,
  isReduced: false,
  screenUpdates: new Set<() => void>(),
}

// Less motion, because the person asked for it on the phone or because the app
// turned motion off in its design.
export function useReducedMotion(): boolean {
  const { motion } = useDesign()
  const isReducedOnPhone = useSyncExternalStore(
    followReducedMotion,
    readReducedMotion,
    readReducedMotionOnServer,
  )

  return isReducedOnPhone || motion.speed == 'off'
}

// How long a movement takes in this design: 1 is its usual time, 2 is twice as
// long and 0 is at once. Multiply every duration by it.
export function useTimeScale(): number {
  const { motion } = useDesign()
  const isMotionReduced = useReducedMotion()

  if (isMotionReduced) {
    return 0
  }

  return readTimeScale(motion.speed)
}

// The same for something that only fades. Nothing travels in it, so with less
// motion it stays and keeps its usual time.
export function useFadeScale(): number {
  const timeScale = useTimeScale()

  if (timeScale == 0) {
    return 1
  }

  return timeScale
}

export function readTimeScale(speed: MotionSpeed): number {
  switch (speed) {
    case 'calm':
      return 1.6

    case 'normal':
      return 1

    case 'quick':
      return 0.6

    case 'off':
      return 0
  }
}

export function readReducedMotion(): boolean {
  return sharedMotion.isReduced
}

export function followReducedMotion(updateScreen: () => void) {
  sharedMotion.screenUpdates.add(updateScreen)
  listenToPhoneOnce()

  return function stopFollowing() {
    sharedMotion.screenUpdates.delete(updateScreen)
  }
}

function listenToPhoneOnce() {
  if (sharedMotion.isListening) {
    return
  }

  sharedMotion.isListening = true

  AccessibilityInfo.addEventListener('reduceMotionChanged', rememberMotion)
  AccessibilityInfo.isReduceMotionEnabled().then(rememberMotion)
}

function rememberMotion(isReduced: boolean) {
  if (sharedMotion.isReduced == isReduced) {
    return
  }

  sharedMotion.isReduced = isReduced

  for (const updateScreen of sharedMotion.screenUpdates) {
    updateScreen()
  }
}

// The server cannot know the setting, and the first screen must match its page.
function readReducedMotionOnServer(): boolean {
  return false
}
