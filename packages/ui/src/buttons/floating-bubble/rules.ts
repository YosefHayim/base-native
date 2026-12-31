import {
  isSpringStill,
  moveSpring,
  type Spring,
} from '../../motion/moving-marker-shape'

export type BubbleSide = 'start' | 'end'

export interface BubblePlace {
  side: BubbleSide
  // From 0 at the top of the free height to 1 at its bottom.
  height: number
}

export interface BubblePoint {
  x: number
  y: number
}

// Where the bubble's upper left corner may stand.
export interface BubbleRoom {
  left: number
  right: number
  top: number
  bottom: number
}

export interface LayerFrame {
  width: number
  height: number
}

export interface BubbleInsets {
  top?: number
  bottom?: number
}

interface FreeRoom {
  layer: LayerFrame
  bubbleSide: number
  insets: BubbleInsets
  // How far down the layer the keyboard starts, or null while it is away.
  keyboardTop: number | null
}

interface PlacedBubble {
  place: BubblePlace
  room: BubbleRoom
  isRightToLeft: boolean
}

interface LetGo {
  corner: BubblePoint
  // In pixels for each second.
  speed: BubblePoint
  room: BubbleRoom
  isRightToLeft: boolean
}

interface Throw {
  corner: BubblePoint
  speed: BubblePoint
  target: BubblePoint
}

interface FingerStep {
  speed: BubblePoint
  moved: BubblePoint
  seconds: number
}

export interface BubbleGoal extends BubblePoint {
  // 1 is its usual size.
  scale: number
}

export interface BubblePose {
  x: Spring
  y: Spring
  scale: Spring
}

interface BubbleMove {
  pose: BubblePose
  goal: BubbleGoal
  isHeld: boolean
  isLiquid: boolean
  seconds: number
}

export const BUBBLE_MARGIN = 10

// How far a bubble that is let go would still glide by itself.
const GLIDE_SECONDS = 0.18
const TARGET_REACH = 72
const THROW_REACH = 84
const THROW_SPEED = 700
const SMOOTHING_SECONDS = 0.04
const KEY_STEPS = 8

const MOST_STRETCH = 0.16
const FULL_STRETCH_SPEED = 2600

export function readBubbleRoom({
  layer,
  bubbleSide,
  insets,
  keyboardTop,
}: FreeRoom): BubbleRoom {
  const top = (insets.top ?? 0) + BUBBLE_MARGIN
  let floor = layer.height - (insets.bottom ?? 0)

  if (keyboardTop != null) {
    floor = Math.min(floor, keyboardTop)
  }

  const right = layer.width - BUBBLE_MARGIN - bubbleSide
  const bottom = floor - BUBBLE_MARGIN - bubbleSide

  return {
    left: BUBBLE_MARGIN,
    right: Math.max(right, BUBBLE_MARGIN),
    top,
    bottom: Math.max(bottom, top),
  }
}

export function readRestingCorner({
  place,
  room,
  isRightToLeft,
}: PlacedBubble): BubblePoint {
  const height = Math.min(Math.max(place.height, 0), 1)
  const y = room.top + (room.bottom - room.top) * height
  const isAtLeft = (place.side == 'start') != isRightToLeft

  if (isAtLeft) {
    return { x: room.left, y }
  }

  return { x: room.right, y }
}

// The keyboard only lifts what it would cover. The place itself stays, so the
// bubble goes back down when the keyboard leaves.
export function keepOverKeyboard(
  corner: BubblePoint,
  roomNow: BubbleRoom,
): BubblePoint {
  return { x: corner.x, y: Math.min(corner.y, roomNow.bottom) }
}

// It glides on a little in the direction of the finger, and settles at the side
// that is nearest from there.
export function pickSettledPlace({
  corner,
  speed,
  room,
  isRightToLeft,
}: LetGo): BubblePlace {
  const glidedX = corner.x + speed.x * GLIDE_SECONDS
  const glidedY = corner.y + speed.y * GLIDE_SECONDS
  const isAtLeft = glidedX < (room.left + room.right) / 2
  const freeHeight = room.bottom - room.top
  let side: BubbleSide = 'end'
  let height = 0

  if (isAtLeft != isRightToLeft) {
    side = 'start'
  }

  if (freeHeight > 0) {
    height = (glidedY - room.top) / freeHeight
  }

  return { side, height: Math.min(Math.max(height, 0), 1) }
}

export function isNearTarget(corner: BubblePoint, target: BubblePoint) {
  return readDistance(corner, target) < TARGET_REACH
}

// A throw counts when it is quick and its line runs through the target.
export function isThrownAt({ corner, speed, target }: Throw): boolean {
  const fullSpeed = Math.hypot(speed.x, speed.y)

  if (fullSpeed < THROW_SPEED) {
    return false
  }

  const wayX = target.x - corner.x
  const wayY = target.y - corner.y
  const wayAlong = (wayX * speed.x + wayY * speed.y) / fullSpeed

  if (wayAlong < 0) {
    return false
  }

  const closest = {
    x: corner.x + (speed.x / fullSpeed) * wayAlong,
    y: corner.y + (speed.y / fullSpeed) * wayAlong,
  }

  return readDistance(closest, target) < THROW_REACH
}

function readDistance(one: BubblePoint, other: BubblePoint): number {
  return Math.hypot(one.x - other.x, one.y - other.y)
}

// One late picture must not count as a throw, so the last few are mixed.
export function readFingerSpeed({
  speed,
  moved,
  seconds,
}: FingerStep): BubblePoint {
  if (seconds <= 0) {
    return speed
  }

  const newShare = Math.min(seconds / SMOOTHING_SECONDS, 1)

  return {
    x: speed.x + (moved.x / seconds - speed.x) * newShare,
    y: speed.y + (moved.y / seconds - speed.y) * newShare,
  }
}

// The arrow keys: sideways to the other side, up and down in even steps.
export function movePlaceWithKey(
  { place, isRightToLeft }: { place: BubblePlace; isRightToLeft: boolean },
  key: string,
): BubblePlace {
  const height = Math.round(place.height * KEY_STEPS)

  switch (key) {
    case 'ArrowLeft':
      return { ...place, side: pickLeftSide(isRightToLeft) }

    case 'ArrowRight':
      return { ...place, side: pickLeftSide(isRightToLeft == false) }

    case 'ArrowUp':
      return { ...place, height: Math.max(height - 1, 0) / KEY_STEPS }

    case 'ArrowDown':
      return { ...place, height: Math.min(height + 1, KEY_STEPS) / KEY_STEPS }

    default:
      return place
  }
}

export function pickOtherSide(side: BubbleSide): BubbleSide {
  if (side == 'start') {
    return 'end'
  }

  return 'start'
}

function pickLeftSide(isRightToLeft: boolean): BubbleSide {
  if (isRightToLeft) {
    return 'end'
  }

  return 'start'
}

export function createRestingBubble({ x, y, scale }: BubbleGoal): BubblePose {
  return {
    x: { at: x, speed: 0 },
    y: { at: y, speed: 0 },
    scale: { at: scale, speed: 0 },
  }
}

export function moveBubble({
  pose,
  goal,
  isHeld,
  isLiquid,
  seconds,
}: BubbleMove): BubblePose {
  return {
    x: moveSpring({
      spring: pose.x,
      goal: goal.x,
      ...pickPull({ isHeld, isLiquid, damping: 0.74 }),
      seconds,
    }),
    // Down it only eases: a bubble that swings up and down looks loose.
    y: moveSpring({
      spring: pose.y,
      goal: goal.y,
      ...pickPull({ isHeld, isLiquid, damping: 0.92 }),
      seconds,
    }),
    scale: moveSpring({
      spring: pose.scale,
      goal: goal.scale,
      stiffness: 420,
      damping: 0.9,
      seconds,
    }),
  }
}

export function isBubbleStill(pose: BubblePose, goal: BubbleGoal): boolean {
  const isFullSize = Math.abs(pose.scale.at - goal.scale) < 0.004

  return (
    isFullSize && isSpringStill(pose.x, goal.x) && isSpringStill(pose.y, goal.y)
  )
}

interface PullChoice {
  isHeld: boolean
  isLiquid: boolean
  damping: number
}

function pickPull({ isHeld, isLiquid, damping }: PullChoice) {
  if (isHeld) {
    return { stiffness: 2600, damping: 0.95 }
  }

  if (isLiquid == false) {
    return { stiffness: 320, damping: 1 }
  }

  return { stiffness: 230, damping }
}

// A quick bubble gets longer in the direction it flies, and thinner across it,
// so it keeps its volume.
export function readStretch(pose: BubblePose, isLiquid: boolean) {
  const speed = Math.hypot(pose.x.speed, pose.y.speed)

  if (isLiquid == false) {
    return { along: 1, across: 1, degrees: 0 }
  }

  const along = 1 + MOST_STRETCH * Math.tanh(speed / FULL_STRETCH_SPEED)
  const turn = Math.atan2(pose.y.speed, pose.x.speed)

  return { along, across: 1 / along, degrees: (turn * 180) / Math.PI }
}
