// How far a row was pulled, in the direction of reading. Above zero it moved
// forward and uncovers the mark at its start, below zero the buttons at its end.
interface RowPull {
  startPulled: number
  movedRight: number
  isRightToLeft: boolean
}

interface PullLimits {
  hasStartAction: boolean
  buttonsWidth: number
  rowWidth: number
}

interface RowRelease {
  pulled: number
  // Points per millisecond, in the direction of reading.
  speed: number
  buttonsWidth: number
  rowWidth: number
}

export type SwipeEnd = 'closed' | 'open' | 'startAction' | 'endAction'

export const START_ACTION_DISTANCE = 72

const SHARE_OF_ROW_FOR_END_ACTION = 0.6
const RESISTANCE = 0.25
const FLICK_SPEED = 0.4

export function readRowPull({
  startPulled,
  movedRight,
  isRightToLeft,
}: RowPull) {
  if (isRightToLeft) {
    return startPulled - movedRight
  }

  return startPulled + movedRight
}

export function limitRowPull(
  pulled: number,
  { hasStartAction, buttonsWidth, rowWidth }: PullLimits,
) {
  if (pulled > 0 && hasStartAction == false) {
    return 0
  }

  if (pulled < 0 && buttonsWidth == 0) {
    return 0
  }

  // Past its goal the row gets heavy, so the hand feels that it is far enough.
  if (pulled > START_ACTION_DISTANCE) {
    const tooFar = pulled - START_ACTION_DISTANCE

    return START_ACTION_DISTANCE + tooFar * RESISTANCE
  }

  return Math.max(pulled, -rowWidth)
}

export function isPulledToTheEnd(pulled: number, rowWidth: number) {
  return rowWidth > 0 && pulled <= -rowWidth * SHARE_OF_ROW_FOR_END_ACTION
}

export function pickSwipeEnd({
  pulled,
  speed,
  buttonsWidth,
  rowWidth,
}: RowRelease): SwipeEnd {
  if (pulled >= START_ACTION_DISTANCE) {
    return 'startAction'
  }

  if (pulled >= 0) {
    return 'closed'
  }

  if (isPulledToTheEnd(pulled, rowWidth)) {
    return 'endAction'
  }

  if (speed <= -FLICK_SPEED) {
    return 'open'
  }

  if (speed >= FLICK_SPEED) {
    return 'closed'
  }

  if (pulled <= -buttonsWidth / 2) {
    return 'open'
  }

  return 'closed'
}
