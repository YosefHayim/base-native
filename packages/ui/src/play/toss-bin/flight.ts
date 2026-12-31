// All places are measured in points from the left top corner of the control.
export interface Place {
  x: number
  y: number
}

// A thing on its way: its middle, how much of it is already a ball of paper
// (0 is flat, 1 is a ball) and how far it is turned, in degrees.
export interface Pose extends Place {
  crumple: number
  turn: number
}

export interface Flight {
  from: Pose
  to: Pose
  // How far above the straight line it flies, in points.
  height: number
  milliseconds: number
  // Balls bounce on the pile, flat things slow down and lie still.
  landing: 'bounce' | 'soft'
}

interface Release {
  at: Place
  // The middle of the opening of the bin.
  mouth: Place
  // Points per millisecond, at the moment the finger let go.
  speed: Place
}

// The bin is drawn on this box, and its opening is this far below the top.
export const BIN_WIDTH = 136
export const BIN_HEIGHT = 128
export const MOUTH_TOP = 20
export const BALL_SIDE = 34

const MOUTH_REACH = 84
const HELD_ABOVE_MOUTH = 40
const SLOWEST_THROW = 0.45
const WIDEST_AIM_DEGREES = 42
// A throw goes on for its speed times this, if nothing stops it.
const THROW_MILLISECONDS = 620

const CAUGHT_FOR = 36
const CAUGHT_SHARE = 0.5
const FREES_WITHIN = 40
const SIDEWAYS_IN_BIN = 0.2
const FLAT_ABOVE_MOUTH = 96

const CRUMPLES_WITHIN = 0.45
const LANDS_AT = 0.8
const BOUNCE_HEIGHT = 9

export function isOverBin(at: Place, mouth: Place): boolean {
  const isAcrossMouth = Math.abs(at.x - mouth.x) < MOUTH_REACH

  return isAcrossMouth && at.y > mouth.y - HELD_ABOVE_MOUTH
}

// It goes in when it is dropped over the bin, or thrown at it hard enough.
export function goesIntoBin({ at, mouth, speed }: Release): boolean {
  if (isOverBin(at, mouth)) {
    return true
  }

  const throwSpeed = Math.hypot(speed.x, speed.y)

  if (throwSpeed < SLOWEST_THROW) {
    return false
  }

  const wayRight = mouth.x - at.x
  const wayDown = mouth.y - at.y
  const distance = Math.hypot(wayRight, wayDown)
  const towardsMouth =
    (speed.x * wayRight + speed.y * wayDown) / (throwSpeed * distance)
  const aimDegrees = (Math.acos(towardsMouth) * 180) / Math.PI
  const isAimedAtBin = aimDegrees <= WIDEST_AIM_DEGREES

  return isAimedAtBin && throwSpeed * THROW_MILLISECONDS >= distance
}

// The bin is below the things, so a finger that goes up wants to read on.
export function goesWithThePage(moved: Place): boolean {
  return moved.y < 0 && Math.abs(moved.y) > Math.abs(moved.x)
}

// The other balls hold a ball back at first, and then it slips free.
export function feelPull(movedUp: number): number {
  if (movedUp <= CAUGHT_FOR) {
    return movedUp * CAUGHT_SHARE
  }

  return movedUp - CAUGHT_FOR * CAUGHT_SHARE
}

// Between the walls of the bin a ball can hardly move to the side.
export function feelSideways(movedRight: number, movedUp: number): number {
  const freeShare = keepShare((movedUp - CAUGHT_FOR) / FREES_WITHIN)

  return movedRight * mix(SIDEWAYS_IN_BIN, 1, freeShare)
}

export function isFree(movedUp: number): boolean {
  return movedUp > CAUGHT_FOR
}

// Out of the bin the ball opens the higher it is held.
export function readCrumpleInHand(at: Place, mouth: Place): number {
  const heightAboveMouth = mouth.y - at.y

  return keepShare(1 - heightAboveMouth / FLAT_ABOVE_MOUTH)
}

export function isPulledOut(at: Place, mouth: Place): boolean {
  return at.y < mouth.y - BALL_SIDE / 2
}

// The share goes from 0 at the start to 1 at the end.
export function readFlightPose(flight: Flight, share: number): Pose {
  const { from, to, height } = flight
  const shareLeft = 1 - keepShare(share)
  let wayShare = 1 - shareLeft * shareLeft
  let bounce = 0

  if (flight.landing == 'bounce') {
    wayShare = keepShare(share / LANDS_AT)
    bounce = readBounce(share)
  }

  const arch = 4 * wayShare * (1 - wayShare) * height

  return {
    x: mix(from.x, to.x, wayShare),
    y: mix(from.y, to.y, wayShare) - arch - bounce,
    crumple: mix(from.crumple, to.crumple, readCrumpleShare(flight, wayShare)),
    turn: mix(from.turn, to.turn, wayShare),
  }
}

// It is crushed right after the throw, and opens only just before it lies flat.
function readCrumpleShare({ from, to }: Flight, wayShare: number): number {
  if (to.crumple >= from.crumple) {
    return keepShare(wayShare / CRUMPLES_WITHIN)
  }

  return keepShare((wayShare - (1 - CRUMPLES_WITHIN)) / CRUMPLES_WITHIN)
}

function readBounce(share: number): number {
  if (share <= LANDS_AT || share >= 1) {
    return 0
  }

  const bounceShare = (share - LANDS_AT) / (1 - LANDS_AT)

  return Math.sin(bounceShare * Math.PI) * BOUNCE_HEIGHT
}

// Where each ball lies in the bin, from the bottom up. More balls than places
// share the last one, on top of the pile.
export function findBallPlace(position: number): Place {
  const lastPlace = BALL_PLACES.length - 1

  return BALL_PLACES[Math.min(position, lastPlace)] ?? { x: 68, y: 102 }
}

const BALL_PLACES: readonly Place[] = [
  { x: 68, y: 103 },
  { x: 44, y: 99 },
  { x: 92, y: 99 },
  { x: 56, y: 79 },
  { x: 81, y: 78 },
  { x: 36, y: 71 },
  { x: 99, y: 69 },
  { x: 67, y: 57 },
  { x: 43, y: 47 },
  { x: 91, y: 45 },
  { x: 67, y: 33 },
]

function mix(from: number, to: number, share: number): number {
  return from + (to - from) * share
}

function keepShare(share: number): number {
  return Math.min(Math.max(share, 0), 1)
}
