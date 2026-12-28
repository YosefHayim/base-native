import { mix, smoothen } from './scene-motion'

// Where something is at one second, and how fast it moves there. Without a speed
// it comes to a stop.
interface MotionKey {
  at: number
  is: number
  speed?: number
}

export type MotionKeys = readonly [MotionKey, ...MotionKey[]]

// Like a track, but heavy things keep their speed from one key to the next.
export function followKeys(keys: MotionKeys, seconds: number): number {
  let previousKey = keys[0]

  for (const key of keys) {
    if (seconds < key.at) {
      return moveBetweenKeys(previousKey, key, seconds)
    }

    previousKey = key
  }

  return previousKey.is
}

function moveBetweenKeys(
  previousKey: MotionKey,
  key: MotionKey,
  seconds: number,
): number {
  const length = key.at - previousKey.at

  if (length <= 0) {
    return key.is
  }

  const share = (seconds - previousKey.at) / length
  const leaving = share * (1 - share) ** 2 * (previousKey.speed ?? 0)
  const arriving = share ** 2 * (share - 1) * (key.speed ?? 0)
  const straightOn = mix(previousKey.is, key.is, smoothen(share))

  return straightOn + (leaving + arriving) * length
}
