import type { MapSpot } from './places-map-camera'

const KEY_REACH = 90
const KEY_REACH_WITH_SHIFT = 270

interface HeldKeys {
  altKey: boolean
  ctrlKey: boolean
  metaKey: boolean
}

// Such as Command and plus, which makes the whole page larger.
export function isBrowserShortcut({ altKey, ctrlKey, metaKey }: HeldKeys) {
  return altKey || ctrlKey || metaKey
}

export function readZoomKey(key: string): number {
  switch (key) {
    // The same key as plus, without Shift.
    case '=':
    case '+':
      return 1

    case '-':
      return -1

    default:
      return 0
  }
}

// How far a key moves the map. It goes the other way, so that you see more in the
// direction you press.
export function readKeyWay(key: string, hasShift: boolean): MapSpot | null {
  let reach = KEY_REACH

  if (hasShift) {
    reach = KEY_REACH_WITH_SHIFT
  }

  switch (key) {
    case 'ArrowUp':
      return { right: 0, down: reach }

    case 'ArrowDown':
      return { right: 0, down: -reach }

    case 'ArrowRight':
      return { right: -reach, down: 0 }

    case 'ArrowLeft':
      return { right: reach, down: 0 }

    default:
      return null
  }
}
