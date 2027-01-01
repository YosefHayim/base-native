import { useSyncExternalStore } from 'react'
import { Platform } from 'react-native'

import { askMedia } from '../device/media-question'

const FINGER_QUERY = '(pointer: coarse)'

// Whether the screen is touched with a finger, in an app or in a phone's
// browser. A mouse is exact enough for something smaller.
export function useIsFinger(): boolean {
  return useSyncExternalStore(
    followPointer,
    isPointerFinger,
    isPointerFingerAheadOfTime,
  )
}

function followPointer(onChange: () => void) {
  const pointer = askMedia(FINGER_QUERY)

  pointer?.addEventListener('change', onChange)

  return function stopFollowing() {
    pointer?.removeEventListener('change', onChange)
  }
}

function isPointerFinger(): boolean {
  if (Platform.OS != 'web') {
    return true
  }

  return askMedia(FINGER_QUERY)?.matches == true
}

// The page is drawn once before anybody knows what it is touched with.
function isPointerFingerAheadOfTime(): boolean {
  return Platform.OS != 'web'
}
