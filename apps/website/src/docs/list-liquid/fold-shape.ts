// How a group of the list opens and closes, in numbers. Everything follows one
// front: the place under the title that the groups below have reached.
import type { Spring } from 'touchmade/moving-marker-shape'

interface FoldReach {
  fullHeight: number
  // From the title of the group to the lower edge of the list.
  heightInView: number
}

interface FoldFront {
  isOpen: boolean
  front: number
  fullHeight: number
}

interface FoldWay {
  front: number
  start: number
  goal: number
}

export interface RowLook {
  opacity: number
  lift: number
}

// The groups below go this much further than the lower edge, out of sight.
const PAST_THE_EDGE = 48

// A row begins to come out this far behind the front, and is there after a way
// of its own height. So no row ever touches the title below it.
const ROW_BEHIND_FRONT = 4
const ROW_WAY = 32
const ROW_LIFT = 12

const MOST_SWELLING = 14

// A group with 63 rows is much longer than the list. Its movement ends where
// nobody sees it, so it is as calm as the one of a short group.
export function readOpenFront({ fullHeight, heightInView }: FoldReach): number {
  return Math.min(fullHeight, Math.max(heightInView, 0) + PAST_THE_EDGE)
}

// The page already has its final layout. This is how far everything below still
// is from its place.
export function readShiftBelow({ isOpen, front, fullHeight }: FoldFront) {
  if (isOpen) {
    return front - fullHeight
  }

  return front
}

export function readRowLook(rowTop: number, front: number): RowLook {
  const way = (front - rowTop - ROW_BEHIND_FRONT) / ROW_WAY
  const opacity = Math.min(Math.max(way, 0), 1)

  return { opacity, lift: -ROW_LIFT * (1 - opacity) }
}

// 0 at the start and 1 at the goal.
export function readShareOfWay({ front, start, goal }: FoldWay): number {
  if (start == goal) {
    return 1
  }

  return Math.min(Math.max((front - start) / (goal - start), 0), 1)
}

// The highlight on the title swells while the rows leave it, and is itself
// again when they have.
export function readSwelling(shareOfWay: number): number {
  return MOST_SWELLING * 4 * shareOfWay * (1 - shareOfWay)
}

// The rest of the way is too short to see.
export function hasArrived(front: Spring, goal: number): boolean {
  return Math.abs(front.at - goal) < 0.3 && Math.abs(front.speed) < 12
}
