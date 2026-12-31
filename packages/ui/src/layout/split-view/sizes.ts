import { keepBetween } from '../../device/keep-between'

export interface SplitLimits {
  viewWidth: number
  leastListWidth: number
  leastDetailWidth: number
}

interface ListWidthDrag {
  startWidth: number
  movedRight: number
  isRightToLeft: boolean
}

interface DividerKey {
  key: string
  listWidth: number
  isRightToLeft: boolean
}

const MIDDLE_PULL = 14
const KEY_STEP = 16

// Both need their least width. Otherwise they stand one after the other.
export function hasRoomForBoth({
  viewWidth,
  leastListWidth,
  leastDetailWidth,
}: SplitLimits) {
  return viewWidth >= leastListWidth + leastDetailWidth
}

export function readWidestList({ viewWidth, leastDetailWidth }: SplitLimits) {
  return viewWidth - leastDetailWidth
}

export function limitListWidth(listWidth: number, limits: SplitLimits) {
  const widest = Math.max(limits.leastListWidth, readWidestList(limits))

  return keepBetween(listWidth, limits.leastListWidth, widest)
}

export function readDraggedWidth({
  startWidth,
  movedRight,
  isRightToLeft,
}: ListWidthDrag) {
  if (isRightToLeft) {
    return startWidth - movedRight
  }

  return startWidth + movedRight
}

// Near the middle the divider goes right there: on an unfolded phone that is
// the fold, and nobody wants a line of text to run across it.
export function pullToMiddle(listWidth: number, viewWidth: number) {
  const middle = viewWidth / 2

  if (Math.abs(listWidth - middle) <= MIDDLE_PULL) {
    return middle
  }

  return listWidth
}

export function isInMiddle(listWidth: number, viewWidth: number) {
  return Math.abs(listWidth - viewWidth / 2) < 1
}

// The width that a key asks for, or null for a key that does something else.
export function readKeyWidth({
  key,
  listWidth,
  isRightToLeft,
}: DividerKey): number | null {
  if (key == 'Home') {
    return 0
  }

  if (key == 'End') {
    return Infinity
  }

  if (key != 'ArrowLeft' && key != 'ArrowRight') {
    return null
  }

  const isWider = (key == 'ArrowRight') != isRightToLeft

  if (isWider) {
    return listWidth + KEY_STEP
  }

  return listWidth - KEY_STEP
}

// How far the list is between its least and its most width, in percent.
export function readDividerPercent(listWidth: number, limits: SplitLimits) {
  const way = readWidestList(limits) - limits.leastListWidth

  if (way <= 0) {
    return 0
  }

  const share = (listWidth - limits.leastListWidth) / way

  return Math.round(Math.min(1, Math.max(0, share)) * 100)
}

// A quick flick closes it too, however short the way was.
export function closesDetail({
  movedShare,
  speed,
}: {
  movedShare: number
  speed: number
}) {
  if (speed < -0.3) {
    return false
  }

  return movedShare > 0.4 || (speed > 0.5 && movedShare > 0.04)
}
