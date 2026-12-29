import { useSyncExternalStore } from 'react'
import { Platform } from 'react-native'

import { useDesign } from '../design/design-provider'

const TOUCH_ROW_HEIGHT = 44
const FINGER_QUERY = '(pointer: coarse)'

interface Pointer {
  matches: boolean
  addEventListener: (name: 'change', listener: () => void) => void
  removeEventListener: (name: 'change', listener: () => void) => void
}

interface MediaHost {
  matchMedia: (query: string) => Pointer
}

// A mouse is exact enough for a lower row. A finger isn't, in an app or in a
// phone's browser.
export function useRowHeight(): number {
  const design = useDesign()
  const isFinger = useSyncExternalStore(
    followPointer,
    isPointerFinger,
    isPointerFingerAheadOfTime,
  )

  if (isFinger) {
    return Math.max(design.controlHeight, TOUCH_ROW_HEIGHT)
  }

  return design.controlHeightSmall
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
