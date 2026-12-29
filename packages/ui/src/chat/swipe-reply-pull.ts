export const REPLY_DISTANCE = 56
const LONGEST_PULL = 84
const DRAG_SLOP = 8

interface FingerMove {
  movedRight: number
  isRightToLeft: boolean
}

interface FirstMove extends FingerMove {
  movedDown: number
}

// A message follows the finger up to the point where it will be answered. Past
// that it gives less and less, like a band, and never leaves its place.
export function readPull({ movedRight, isRightToLeft }: FingerMove): number {
  const forward = readForward({ movedRight, isRightToLeft })

  if (forward <= 0) {
    return 0
  }

  if (forward <= REPLY_DISTANCE) {
    return forward
  }

  const past = forward - REPLY_DISTANCE
  const room = LONGEST_PULL - REPLY_DISTANCE

  return REPLY_DISTANCE + (room * past) / (past + room)
}

export function willReply(pull: number): boolean {
  return pull >= REPLY_DISTANCE
}

// Up and down belongs to the list, and the other way to whatever lies around it.
export function isPullStart({
  movedRight,
  movedDown,
  isRightToLeft,
}: FirstMove): boolean {
  const forward = readForward({ movedRight, isRightToLeft })

  return forward >= DRAG_SLOP && forward > Math.abs(movedDown) * 1.5
}

function readForward({ movedRight, isRightToLeft }: FingerMove): number {
  if (isRightToLeft) {
    return -movedRight
  }

  return movedRight
}
