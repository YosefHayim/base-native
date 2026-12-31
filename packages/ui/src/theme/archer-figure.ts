import { keepBetween } from '../device/keep-between'
import { type KidPlace, type KidStance, placeKid } from './kid-stance'
import {
  drawLine,
  mix,
  mixPoints,
  moveAlongAngle,
  round,
  writePoint,
} from './scene-motion'
import type { Point } from './spread-outlines'
import {
  drawStickFigure,
  findStickJoints,
  type StickPose,
} from './stick-figure'
import type { SceneColor, SceneShape } from './theme-scene/theme-scene'

export interface Archer extends KidPlace {
  stance: KidStance
  // Where the arrow points, in radians above the level line.
  aim: number
  // 0 holds the bow at his side, 1 holds it up to the target.
  aiming: number
  // How much of his pulling hand belongs to the string.
  pulling: number
  // 0 is a string at rest, 1 fully drawn. It swings below 0 after the shot.
  drawn: number
  // The angle of the bow while he only carries it.
  carriedAngle: number
}

export interface Bow {
  grip: Point
  // Where the arrow sits on the string.
  nock: Point
  angle: number
  drawn: number
}

// The arrow passes just above his shoulders, so his pulling hand ends beside his
// chin and the elbow behind him.
const REACH = 23.5
const ARROW_ABOVE_SHOULDERS = 2.4

// The bow at scale 1. Drawn, its tips come closer to him and to each other.
const STRING_AT_REST = 5
const DRAW_LENGTH = 20
const HALF_BOW = 20
const TIPS_COME_BACK = 7
const TIPS_COME_TOGETHER = 4
const BOW_LINE = 1.2
const STRING_LINE = 0.55

export function poseArcher(archer: Archer): StickPose {
  const { stance, aim, aiming, scale } = archer
  const upwards = Math.max(aim, 0) * aiming

  // The higher the target, the more he bends back.
  const leaning: KidStance = {
    ...stance,
    lean: stance.lean + upwards * 0.3,
    headTilt: stance.headTilt - upwards * 0.4,
  }
  const kid = placeKid(leaning, archer)
  const { shoulders } = findStickJoints(kid)
  const aboveShoulders = moveForward(
    shoulders,
    aim + Math.PI / 2,
    ARROW_ABOVE_SHOULDERS * Math.cos(aim) * scale,
  )
  const aimingHand = moveForward(aboveShoulders, aim, REACH * scale)

  const poseWithBow = {
    ...kid,
    rightHand: mixPoints(kid.rightHand, aimingHand, aiming),
  }
  const { nock } = findBow(poseWithBow, archer)

  return {
    ...poseWithBow,
    leftHand: mixPoints(kid.leftHand, nock, archer.pulling),
  }
}

export function findBow({ rightHand }: StickPose, archer: Archer): Bow {
  const { aim, aiming, drawn, scale, carriedAngle } = archer
  const angle = mix(carriedAngle, aim, aiming)
  const nockDistance = (STRING_AT_REST + DRAW_LENGTH * drawn) * scale

  return {
    grip: rightHand,
    nock: moveForward(rightHand, angle, -nockDistance),
    angle,
    drawn,
  }
}

// Forward is where the arrow points: 0 is to the right, more is higher.
export function moveForward(
  start: Point,
  angle: number,
  distance: number,
): Point {
  return {
    x: start.x + Math.cos(angle) * distance,
    y: start.y - Math.sin(angle) * distance,
  }
}

// The arrow lies between his body and his hands.
export function drawArcher(
  archer: Archer,
  arrow: readonly SceneShape[],
): SceneShape[] {
  const kid = poseArcher(archer)
  const { body, hands } = drawStickFigure(kid)

  return [
    ...body,
    ...drawBow(findBow(kid, archer), archer.scale),
    ...arrow,
    ...hands,
  ]
}

function drawBow(
  { grip, nock, angle, drawn }: Bow,
  scale: number,
): SceneShape[] {
  const bend = keepBetween(drawn, -0.3, 1)
  const tipBack = -STRING_AT_REST - TIPS_COME_BACK * bend
  const tipAside = HALF_BOW - TIPS_COME_TOGETHER * bend

  // Along the arrow, and across it.
  function place(along: number, across: number): Point {
    const ahead = moveForward(grip, angle, along * scale)

    return moveForward(ahead, angle + Math.PI / 2, across * scale)
  }

  function drawHalf(side: number): string {
    const handle = place(2.6, side * tipAside * 0.4)
    const belly = place(0.6 + bend, side * tipAside * 0.78)
    const tip = place(tipBack, side * tipAside)

    return `M${writePoint(grip)}C${writePoint(handle)} ${writePoint(belly)} ${writePoint(tip)}`
  }

  const string = drawLine([
    place(tipBack, -tipAside),
    nock,
    place(tipBack, tipAside),
  ])

  return [
    { path: string, stroke: 'ink', strokeWidth: STRING_LINE * scale },
    {
      path: `${drawHalf(-1)}${drawHalf(1)}`,
      stroke: 'ink',
      strokeWidth: BOW_LINE * scale,
    },
  ]
}

// A band around his head with two loose ends. They hang back to where his head
// was a moment ago.
export function drawHeadband(
  kid: StickPose,
  headBefore: Point,
  { color, phase }: { color: SceneColor; phase: number },
): SceneShape[] {
  const { scale, headTilt } = kid
  const { head, headRadius } = findStickJoints(kid)
  const across = Math.PI / 2 - headTilt
  const middle = moveAlongAngle(head, -headTilt, -1.2 * scale)
  const knot = moveAlongAngle(middle, across, -headRadius * 0.94)
  const front = moveAlongAngle(middle, across, headRadius * 0.94)

  const left = {
    x: keepBetween((headBefore.x - head.x) / scale, -9, 9),
    y: keepBetween((headBefore.y - head.y) / scale, -9, 9),
  }

  function drawLooseEnd(order: number): string {
    const wave = Math.sin(phase * 9 + order * 1.7)
    const tip = {
      x: knot.x + (-7.5 + left.x + order) * scale,
      y: knot.y + (1.4 + order * 3 + left.y + wave) * scale,
    }
    const bend = {
      x: mix(knot.x, tip.x, 0.5) - left.x * 0.2 * scale,
      y: mix(knot.y, tip.y, 0.5) - (1.6 + wave * 1.4) * scale,
    }

    return `M${writePoint(knot)}Q${writePoint(bend)} ${writePoint(tip)}`
  }

  return [
    {
      path: `${drawLooseEnd(0)}${drawLooseEnd(1)}`,
      stroke: color,
      strokeWidth: round(1.1 * scale),
    },
    {
      path: drawLine([knot, front]),
      stroke: color,
      strokeWidth: round(1.4 * scale),
    },
  ]
}
