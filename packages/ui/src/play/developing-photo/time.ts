import { keepBetween } from '../../device/keep-between'

export type DevelopingPhotoState = 'loading' | 'ready' | 'failed'

interface AppStanding {
  progress: number | undefined
  state: DevelopingPhotoState
}

interface DevelopingWay {
  from: number
  goal: number
  seconds: number
  shakeCount: number
}

// 1 while the finger goes right, -1 while it goes left, 0 before it has moved.
type ShakeDirection = -1 | 0 | 1

export interface ShakeTrack {
  furthestX: number
  direction: ShakeDirection
  shakeCount: number
}

export function limitShare(share: number): number {
  if (Number.isNaN(share)) {
    return 0
  }

  return keepBetween(share, 0, 1)
}

// How far the print may come with what the app has now.
export function readGoal({ progress, state }: AppStanding): number {
  if (progress != null) {
    return limitShare(progress)
  }

  if (state == 'ready') {
    return 1
  }

  return 0
}

export function readDevelopingMilliseconds({
  from,
  goal,
  seconds,
  shakeCount,
}: DevelopingWay): number {
  if (goal < from) {
    return FADE_BACK_MILLISECONDS
  }

  const countedShakes = Math.min(shakeCount, MOST_COUNTED_SHAKES)
  const pace = 1 + countedShakes * PACE_OF_ONE_SHAKE
  const wayLeft = goal - from

  return (wayLeft * seconds * 1000) / pace
}

// Whole tens, so a screen reader never hears every single percent.
export function readPercent(share: number): number {
  return Math.floor(share * 10) * 10
}

export function startShakeTrack(startX: number): ShakeTrack {
  return { furthestX: startX, direction: 0, shakeCount: 0 }
}

// One shake is one turn of the finger back to where it came from.
export function followShake(track: ShakeTrack, fingerX: number): ShakeTrack {
  const moved = fingerX - track.furthestX
  const isStillGoingOn = moved * track.direction > 0

  if (isStillGoingOn) {
    return { ...track, furthestX: fingerX }
  }

  if (Math.abs(moved) < LEAST_TURN) {
    return track
  }

  const direction = readDirection(moved)

  if (track.direction == 0) {
    return { ...track, furthestX: fingerX, direction }
  }

  return {
    furthestX: fingerX,
    direction,
    shakeCount: track.shakeCount + 1,
  }
}

// The print gives way less and less, so it never leaves its place.
export function readGiveWay(movedAcross: number): number {
  const resistance = 1 + Math.abs(movedAcross) / MOST_GIVE_WAY

  return movedAcross / resistance
}

function readDirection(moved: number): ShakeDirection {
  if (moved > 0) {
    return 1
  }

  return -1
}

export const MOST_GIVE_WAY = 48

// The light moves against the print, and further. It reaches past the picture
// by its longest way, in points, so its edge never shows on a small print.
export const GLOSS_PACE = -1.6
export const GLOSS_REACH = MOST_GIVE_WAY * Math.abs(GLOSS_PACE)

const FADE_BACK_MILLISECONDS = 400
const PACE_OF_ONE_SHAKE = 0.15
const MOST_COUNTED_SHAKES = 10
const LEAST_TURN = 12
