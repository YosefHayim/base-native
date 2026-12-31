import {
  createRestingMarker,
  isMarkerStill,
  isSpringStill,
  type MarkerPose,
  type MarkerStrength,
  moveMarker,
  moveSpring,
  readMarkerBox,
  readRestingGoal,
  type Spring,
} from '../moving-marker-shape'

// A place inside the room, counted from its top left corner.
export interface StopFrame {
  left: number
  top: number
  width: number
  height: number
}

// One marker for each direction, so it can also go to another row.
export interface MarkPose {
  across: MarkerPose
  down: MarkerPose
  // How far it is above its way, so it passes over the words between two stops.
  rise: Spring
}

interface MarkMove {
  pose: MarkPose
  goal: StopFrame
  strength: MarkerStrength
  seconds: number
  hopHeight: number
}

interface MarkDrawing {
  pose: MarkPose
  strength: MarkerStrength
}

interface MarkTrip {
  from: StopFrame | null
  to: StopFrame
  barriers: readonly StopFrame[]
}

const OPENING_SHARE = 0.4
// Quicker than its way across, or it would brush the first letters.
const HOP_SPRING = { stiffness: 3600, damping: 1 }
const MOST_THINNING = 8

export function createRestingMark(frame: StopFrame): MarkPose {
  return {
    across: createRestingMarker(readAcrossGoal(frame)),
    down: createRestingMarker(readDownGoal(frame)),
    rise: { at: 0, speed: 0 },
  }
}

export function moveMark({
  pose,
  goal,
  strength,
  seconds,
  hopHeight,
}: MarkMove): MarkPose {
  return {
    across: moveMarker({
      pose: pose.across,
      goal: readAcrossGoal(goal),
      strength,
      seconds,
    }),
    down: moveMarker({
      pose: pose.down,
      goal: readDownGoal(goal),
      strength,
      seconds,
    }),
    rise: moveSpring({
      spring: pose.rise,
      goal: pickRise({ pose, goal, hopHeight }),
      ...HOP_SPRING,
      seconds,
    }),
  }
}

export function isMarkStill(pose: MarkPose, goal: StopFrame): boolean {
  return (
    isMarkerStill(pose.across, readAcrossGoal(goal)) &&
    isMarkerStill(pose.down, readDownGoal(goal)) &&
    isSpringStill(pose.rise, 0)
  )
}

export function readMarkBox({ pose, strength }: MarkDrawing): StopFrame {
  const restingWidth = Math.max(pose.across.restingWidth.at, 1)
  const restingHeight = Math.max(pose.down.restingWidth.at, 1)

  const across = readMarkerBox({
    pose: pose.across,
    thickness: restingHeight,
    strength,
  })
  const down = readMarkerBox({
    pose: pose.down,
    thickness: restingWidth,
    strength,
  })

  // Going down makes it narrower, going across makes it lower.
  const narrowedBy = Math.min(restingWidth - down.height, MOST_THINNING)
  const loweredBy = Math.min(restingHeight - across.height, MOST_THINNING)
  const width = across.width - narrowedBy
  const height = down.width - loweredBy

  return {
    left: across.left + narrowedBy / 2,
    top: down.left + loweredBy / 2 - pose.rise.at,
    width,
    height,
  }
}

// It comes from the stop before. Without one, or with "…" between the two, it
// opens where it belongs instead of flying there.
export function readTripStart({ from, to, barriers }: MarkTrip): StopFrame {
  if (from == null || from.width == 0) {
    return shrinkToMiddle(to)
  }

  const isBlocked = barriers.some(function isBetweenStops(barrier) {
    return isBetween({ from, to, barrier })
  })

  if (isBlocked) {
    return shrinkToMiddle(to)
  }

  return from
}

// Even a small part of a stop under the mark shows its words on the mark.
export function isTouchedByMark(stop: StopFrame, mark: StopFrame): boolean {
  return (
    stop.left < mark.left + mark.width &&
    mark.left < stop.left + stop.width &&
    stop.top < mark.top + mark.height &&
    mark.top < stop.top + stop.height
  )
}

export function isSamePlace(one: StopFrame, other: StopFrame): boolean {
  return (
    Math.abs(one.left - other.left) < 0.1 &&
    Math.abs(one.top - other.top) < 0.1 &&
    Math.abs(one.width - other.width) < 0.1 &&
    Math.abs(one.height - other.height) < 0.1
  )
}

interface Obstacle {
  from: StopFrame
  to: StopFrame
  barrier: StopFrame
}

function isBetween({ from, to, barrier }: Obstacle): boolean {
  const start = readMiddle(from)
  const end = readMiddle(to)
  const middle = readMiddle(barrier)

  const isBetweenAcross =
    middle.across > Math.min(start.across, end.across) &&
    middle.across < Math.max(start.across, end.across)
  const isBetweenDown =
    middle.down >= Math.min(start.down, end.down) - barrier.height / 2 &&
    middle.down <= Math.max(start.down, end.down) + barrier.height / 2

  return isBetweenAcross && isBetweenDown
}

function shrinkToMiddle(frame: StopFrame): StopFrame {
  const width = frame.width * OPENING_SHARE
  const height = frame.height * OPENING_SHARE

  return {
    left: frame.left + (frame.width - width) / 2,
    top: frame.top + (frame.height - height) / 2,
    width,
    height,
  }
}

function pickRise({
  pose,
  goal,
  hopHeight,
}: Pick<MarkMove, 'pose' | 'goal' | 'hopHeight'>): number {
  const center = (pose.across.left.at + pose.across.right.at) / 2
  const wayLeft = Math.abs(readMiddle(goal).across - center)

  if (wayLeft > hopHeight) {
    return hopHeight
  }

  return 0
}

function readMiddle(frame: StopFrame) {
  return {
    across: frame.left + frame.width / 2,
    down: frame.top + frame.height / 2,
  }
}

function readAcrossGoal(frame: StopFrame) {
  return readRestingGoal({ left: frame.left, width: frame.width }, false)
}

function readDownGoal(frame: StopFrame) {
  return readRestingGoal({ left: frame.top, width: frame.height }, false)
}
