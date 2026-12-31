// 'waiting' lifts slowly, 'open' is all the way up, 'shut' stays down until
// somebody wants to wait again.
export type WaitingShutterStatus = 'waiting' | 'open' | 'shut'

// A gap is the open part under the shutter: 0 is closed, 1 is all the way up.
const FIRST_GAP = 0.08
const LAST_GAP_OF_WAIT = 0.34

const DECIDING_PULL = 40
// Pushed up by hand it gives in a little, and less with every point.
const LARGEST_PUSH = 0.12
const PUSH_STIFFNESS = 3.4

interface Wait {
  seconds: number
  passedSeconds: number
}

interface Pull {
  gapAtStart: number
  // How far the finger went down, as a share of the height. Up is below 0.
  movedDown: number
}

export function cleanSeconds(seconds: number): number {
  if (Number.isFinite(seconds) == false) {
    return 0
  }

  return Math.max(Math.round(seconds), 0)
}

export function readSecondsLeft({ seconds, passedSeconds }: Wait): number {
  return Math.max(cleanSeconds(seconds) - passedSeconds, 0)
}

// During the wait it only shows a crack, however long it takes.
export function readGapOfWait({ seconds, passedSeconds }: Wait): number {
  const wholeWait = Math.max(cleanSeconds(seconds), 1)
  const passedShare = Math.min(passedSeconds / wholeWait, 1)

  return FIRST_GAP + (LAST_GAP_OF_WAIT - FIRST_GAP) * passedShare
}

export function readRestingGap(status: WaitingShutterStatus): number {
  switch (status) {
    case 'waiting':
      return FIRST_GAP

    case 'open':
      return 1

    case 'shut':
      return 0
  }
}

export function feelPull({ gapAtStart, movedDown }: Pull): number {
  if (movedDown >= 0) {
    return Math.max(gapAtStart - movedDown, 0)
  }

  const push = 1 - Math.exp(movedDown * PUSH_STIFFNESS)

  return gapAtStart + push * LARGEST_PUSH
}

// Down shuts it. Up never opens it: a shut one only starts to wait again.
export function readStatusAfterPull(
  status: WaitingShutterStatus,
  pointsDown: number,
): WaitingShutterStatus {
  if (status == 'waiting' && pointsDown >= DECIDING_PULL) {
    return 'shut'
  }

  if (status == 'shut' && pointsDown <= -DECIDING_PULL) {
    return 'waiting'
  }

  return status
}
