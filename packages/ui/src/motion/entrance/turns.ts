// The whole group is there within this time, however many parts it has.
export const WHOLE_GROUP_MILLISECONDS = 480
export const LONGEST_TURN_MILLISECONDS = 280

const LONGEST_WAIT_MILLISECONDS =
  WHOLE_GROUP_MILLISECONDS - LONGEST_TURN_MILLISECONDS
const USUAL_STEP_MILLISECONDS = 60

export interface TurnQueue {
  // The earliest moment at which the next part may start.
  nextStart: number
}

interface Turn {
  queue: TurnQueue
  now: number
  step: number
}

// Many parts share the longest wait, so none of them comes late.
export function readTurnStep(partCount: number): number {
  const gaps = Math.max(partCount - 1, 1)

  return Math.min(USUAL_STEP_MILLISECONDS, LONGEST_WAIT_MILLISECONDS / gaps)
}

// Parts that come into view together follow each other. A part that comes into
// view on its own later does not wait.
export function takeTurn({ queue, now, step }: Turn): number {
  const start = Math.max(now, queue.nextStart)
  const wait = Math.min(start - now, LONGEST_WAIT_MILLISECONDS)

  queue.nextStart = now + wait + step

  return wait
}
