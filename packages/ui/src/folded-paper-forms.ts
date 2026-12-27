import {
  type CornerPlan,
  LIFTED_QUARTER,
  mix,
  type Place,
  placeInSheet,
  SPINE_START,
} from './folded-paper-sheet'

// How far each fold has gone.
export interface Folds {
  // 0 to 1: the sheet bends along its diagonal, like a hand behind an ear.
  cup: number
  // The top of that hand, in radians: how far it bends over.
  hood: number
  // 0 is flat. 1 brings the four tips together. -1 brings the edges together.
  gather: number
  // 0 to 1: the edges go inside and leave four slim points, the "bird base".
  slim: number
  // 0 to 1: two points turn up as neck and tail, two open as wings.
  bird: number
  // The wings in radians: 0 hangs down, half a turn stands straight up.
  wing: number
  // The outer half of a wing follows later.
  wingEnd: number
  // How far one corner of the flat sheet is lifted, in radians.
  liftedCorner: number
}

const QUARTER_TURN = Math.PI / 2
const LAYER_GAP = 0.022
const SLIM_HALF_WIDTH = 0.29
const BIRD_HALF_WIDTH = 0.11
const BIRD_HALF_LENGTH = 0.4
// Measured from hanging straight down.
const NECK_TURN = 2.5
const TAIL_TURN = 2.2
const HEAD_TURN = -1.35
// How far the neck stands open, on the way from one side to the other.
const POINT_HALF_WIDTH = 0.41
const POINT_HANGING = Math.PI / 4
const POINT_AT_BODY = 0.27
const POINT_TURNED_INSIDE_OUT = Math.PI - 0.27

// A quarter stays stiff: when one line tilts, its neighbors must follow so that
// the angle between them stays 45 degrees.
function followTilt(tilt: number): number {
  const alongAxis = Math.cos(tilt)
  const outward = Math.sin(tilt) * Math.SQRT1_2
  const strength = Math.hypot(alongAxis, outward)
  const share = Math.min(1, Math.SQRT1_2 / strength)

  return Math.atan2(outward, alongAxis) + Math.acos(share)
}

function placeOnGatheredSheet(corner: CornerPlan, gather: number): Place {
  const steepTilt = QUARTER_TURN * (1 - Math.abs(gather))

  if (gather >= 0) {
    return placeInSheet(corner, followTilt(steepTilt), steepTilt)
  }

  return placeInSheet(corner, steepTilt, followTilt(steepTilt))
}

function placeWingCorner(corner: CornerPlan, folds: Folds): Place {
  const { quarter, reach } = corner
  const direction = Math.cos(quarter.angle)
  const lateral = corner.side * direction
  const hinge = mix(SLIM_HALF_WIDTH, BIRD_HALF_WIDTH, folds.bird)
  const halfWidth = mix(SLIM_HALF_WIDTH, BIRD_HALF_LENGTH, folds.bird)
  const angle = mix(0.12, folds.wing, folds.bird)
  const endAngle = mix(0.12, folds.wingEnd, folds.bird)
  const innerReach = Math.min(reach, quarter.bendOnSpine)
  const outerReach = Math.max(0, reach - quarter.bendOnSpine)

  let width = 0
  let inset = 0

  if (corner.kind == 'fold') {
    width = halfWidth * (1 - reach)
  }

  if (corner.kind == 'hem') {
    width = 0.02
    inset = LAYER_GAP
  }

  const outward =
    innerReach * Math.sin(angle) +
    outerReach * Math.sin(endAngle) -
    inset * Math.cos(angle)
  const down =
    innerReach * Math.cos(angle) +
    outerReach * Math.cos(endAngle) +
    inset * Math.sin(angle)

  return {
    x: direction * (hinge + outward),
    y: -SPINE_START - down,
    z: lateral * width,
  }
}

// The neck and the tail are the same fold: a slim point turns up between the
// wings. On the way it opens flat and closes to the other side, as real paper
// does, so its layers never pass through each other.
function placeNeckCorner(corner: CornerPlan, folds: Folds): Place {
  const { quarter, reach } = corner
  const forward = Math.sin(quarter.angle)
  const isNeck = quarter.role == 'neck'
  const isUnderCollar = corner.kind == 'fold' && reach <= quarter.collar

  let fullTurn = TAIL_TURN

  if (isNeck) {
    fullTurn = NECK_TURN
  }

  let turn = fullTurn * folds.bird
  let opening = mix(POINT_HANGING, POINT_TURNED_INSIDE_OUT, folds.bird)

  if (isUnderCollar) {
    turn = 0
    opening = mix(POINT_HANGING, POINT_AT_BODY, folds.bird)
  }

  let width = 0
  let layer = 0

  if (corner.kind == 'fold') {
    width = POINT_HALF_WIDTH * (1 - reach)
  }

  if (corner.kind == 'hem') {
    width = 0.05
    layer = LAYER_GAP / 2
  }

  let straightReach = reach
  let headReach = 0

  if (isNeck && corner.kind == 'tip') {
    straightReach = quarter.bendOnSpine
    headReach = 1 - quarter.bendOnSpine
  }

  const headTurn = turn + HEAD_TURN * folds.bird
  const across = width * Math.cos(opening) - layer * Math.sin(opening)
  const sideways = width * Math.sin(opening) + layer * Math.cos(opening)
  const forwardPlace =
    straightReach * Math.sin(turn) +
    headReach * Math.sin(headTurn) +
    across * Math.cos(turn)
  const upPlace =
    -straightReach * Math.cos(turn) -
    headReach * Math.cos(headTurn) +
    across * Math.sin(turn)

  return {
    x: -forward * corner.side * sideways,
    y: -SPINE_START + upPlace,
    z: forward * forwardPlace,
  }
}

function placeOnBird(corner: CornerPlan, folds: Folds): Place {
  if (corner.kind == 'middle') {
    return { x: 0, y: 0, z: 0 }
  }

  const sideX = Math.sign(Math.cos(corner.medianAngle))
  const sideZ = Math.sign(Math.sin(corner.medianAngle))

  if (corner.kind == 'edge') {
    const distance = LAYER_GAP * mix(3, 0.5, folds.bird)

    return {
      x: sideX * distance,
      y: -SPINE_START - 0.02,
      z: sideZ * distance,
    }
  }

  if (corner.kind == 'shoulder') {
    return {
      x: sideX * mix(SLIM_HALF_WIDTH, BIRD_HALF_WIDTH, folds.bird),
      y: -SPINE_START,
      z: sideZ * mix(SLIM_HALF_WIDTH, BIRD_HALF_LENGTH, folds.bird),
    }
  }

  if (corner.quarter.role == 'wing') {
    return placeWingCorner(corner, folds)
  }

  return placeNeckCorner(corner, folds)
}

function liftCorner(corner: CornerPlan, place: Place, folds: Folds): Place {
  if (corner.quarter != LIFTED_QUARTER || corner.kind != 'tip') {
    return place
  }

  const flap = 1 - corner.quarter.bendOnSpine
  const angle = folds.liftedCorner

  return {
    x: place.x - flap * (1 - Math.cos(angle)),
    y: place.y + flap * Math.sin(angle),
    z: place.z,
  }
}

function bendToCup(corner: CornerPlan, place: Place, folds: Folds): Place {
  const angle = folds.cup * QUARTER_TURN
  const isTop = corner.quarter.role == 'tail' && corner.kind == 'tip'
  let topForward = 0
  let topDown = 0

  if (isTop) {
    const flap = 1 - corner.quarter.bendOnSpine

    topForward = flap * Math.sin(folds.hood)
    topDown = flap * (1 - Math.cos(folds.hood))
  }

  return {
    x: place.x * Math.cos(angle),
    y: place.y + Math.abs(place.x) * Math.sin(angle) + topForward,
    z: place.z + topDown,
  }
}

// Where a corner wants to be. The paper then finds the nearest place it can
// reach without stretching.
export function findPlaceInForm(corner: CornerPlan, folds: Folds): Place {
  const gatheredPlace = placeOnGatheredSheet(corner, folds.gather)
  const liftedPlace = liftCorner(corner, gatheredPlace, folds)
  const sheetPlace = bendToCup(corner, liftedPlace, folds)

  if (folds.slim < 0.001) {
    return sheetPlace
  }

  const birdPlace = placeOnBird(corner, folds)

  return {
    x: mix(sheetPlace.x, birdPlace.x, folds.slim),
    y: mix(sheetPlace.y, birdPlace.y, folds.slim),
    z: mix(sheetPlace.z, birdPlace.z, folds.slim),
  }
}
