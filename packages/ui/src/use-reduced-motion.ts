import { useSyncExternalStore } from 'react'
import { AccessibilityInfo } from 'react-native'

// One answer for the whole app, so many controls ask the phone only once.
const sharedMotion = {
  isListening: false,
  isReduced: false,
  screenUpdates: new Set<() => void>(),
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    followReducedMotion,
    readReducedMotion,
    readReducedMotionOnServer,
  )
}

export function pickMotionMilliseconds(
  isMotionReduced: boolean,
  milliseconds: number,
): number {
  if (isMotionReduced) {
    return 0
  }

  return milliseconds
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
