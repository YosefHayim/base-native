import { useSyncExternalStore } from 'react'
import { Platform } from 'react-native'

const FINGER_QUERY = '(pointer: coarse)'

interface Pointer {
  matches: boolean
  addEventListener: (name: 'change', listener: () => void) => void
  removeEventListener: (name: 'change', listener: () => void) => void
}

interface MediaHost {
  matchMedia: (query: string) => Pointer
}

// Whether the screen is touched with a finger, in an app or in a phone's
// browser. A mouse is exact enough for something smaller.
export function useIsFinger(): boolean {
  return useSyncExternalStore(
    followPointer,
    isPointerFinger,
    isPointerFingerAheadOfTime,
  )
}

function canAskMedia(host: object): host is MediaHost {
  return 'matchMedia' in host && typeof host.matchMedia == 'function'
}

function findPointer(): Pointer | null {
  const host: object = globalThis

  if (Platform.OS != 'web' || canAskMedia(host) == false) {
    return null
  }

  return host.matchMedia(FINGER_QUERY)
}

function followPointer(onChange: () => void) {
  const pointer = findPointer()

  pointer?.addEventListener('change', onChange)

  return function stopFollowing() {
    pointer?.removeEventListener('change', onChange)
  }
}

function isPointerFinger(): boolean {
  if (Platform.OS != 'web') {
    return true
  }

  return findPointer()?.matches == true
}

// The page is drawn once before anybody knows what it is touched with.
function isPointerFingerAheadOfTime(): boolean {
  return Platform.OS != 'web'
}
