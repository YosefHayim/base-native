import { type KidPlace, type KidStance, placeKid } from './kid-stance'
import {
  drawLine,
  drawOval,
  type Limb,
  mix,
  mixPoints,
  moveAlongAngle,
  round,
  toDegrees,
  writePoint,
} from './scene-motion'
import type { Point } from './spread-outlines'
import { drawStickFigure, findStickJoints } from './stick-figure'
import type { SceneShape } from './theme-scene/theme-scene'

export interface Magician extends KidPlace {
  stance: KidStance
  // 0 on his head, 1 in his left hand.
  hatInHand: number
  // How the hat is turned in his hand, in degrees. 180 shows its opening.
  hatAngleInHand: number
}

export interface HatPlace extends Point {
  scale: number
  // In degrees.
  angle: number
}

const MAGIC_COLOR = '#14b8a6'

const HAT_ABOVE_HEAD = 2.5
const HAT_TURN = 7
const WAND_LENGTH = 14

// A top hat and a wand are all he needs.
export function drawMagician(magician: Magician): SceneShape[] {
  const kid = placeKid(magician.stance, magician)
  const { body, hands } = drawStickFigure(kid)
  const { rightArm } = findStickJoints(kid)

  return [
    ...body,
    ...drawWand(rightArm, kid.scale),
    ...drawTopHat(findHat(magician)),
    ...hands,
  ]
}

export function findHat(magician: Magician): HatPlace {
  const { hatInHand, hatAngleInHand, scale } = magician
  const kid = placeKid(magician.stance, magician)
  const { head, leftArm } = findStickJoints(kid)
  const onHead = moveAlongAngle(head, -kid.headTilt, -HAT_ABOVE_HEAD * scale)
  const headAngle = toDegrees(kid.headTilt) + HAT_TURN

  return {
    ...mixPoints(onHead, leftArm.end, hatInHand),
    scale,
    angle: mix(headAngle, hatAngleInHand, hatInHand),
  }
}

// Drawn around the middle of its brim. Turned over, it shows its opening.
export function drawTopHat({ x, y, scale, angle }: HatPlace): SceneShape[] {
  const transform = `translate(${writePoint({ x, y })}) rotate(${round(angle)}) scale(${round(scale)})`
  const isTurnedOver = Math.abs(angle) > 110

  const hat: SceneShape[] = [
    { path: HAT, fill: 'ink', stroke: 'ink', strokeWidth: 0.8, transform },
    { path: BRIM, stroke: 'ink', strokeWidth: 1.8, transform },
    { path: HAT_BAND, stroke: MAGIC_COLOR, strokeWidth: 2, transform },
  ]

  if (isTurnedOver) {
    hat.push({ path: OPENING, fill: MAGIC_COLOR, transform })
  }

  return hat
}

// The wand goes on where the lower arm ends, so every wave of it is large.
function drawWand({ joint, end }: Limb, scale: number): SceneShape[] {
  const lowerArm = Math.hypot(end.x - joint.x, end.y - joint.y)
  const share = (WAND_LENGTH * scale) / Math.max(lowerArm, 1)
  const tip = mixPoints(end, joint, -share)
  const tipStart = mixPoints(end, joint, -share * 0.72)

  return [
    { path: drawLine([end, tip]), stroke: 'ink', strokeWidth: 1.5 * scale },
    {
      path: drawLine([tipStart, tip]),
      stroke: MAGIC_COLOR,
      strokeWidth: 2 * scale,
    },
  ]
}

const HAT = 'M-4.4 0L-5 -9.6H5L4.4 0Z'
const HAT_BAND = 'M-3.9 -2.4H3.9'
const BRIM = 'M-7.8 0H7.8'
const OPENING = drawOval({ x: 0, y: 0.4 }, 4.6, 1.1)
