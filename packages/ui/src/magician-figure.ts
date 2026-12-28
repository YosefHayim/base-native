import { drawStickerEdge } from './figure-parts'
import { type KidPlace, type KidStance, placeKid } from './kid-stance'
import {
  drawOval,
  type Limb,
  mix,
  mixPoints,
  round,
  toDegrees,
  writePoint,
} from './scene-motion'
import {
  drawKid,
  findBoneLine,
  type KidPose,
  placeOnHead,
  reachWithArms,
} from './skeleton-kid'
import type { Point } from './spread-outlines'
import type { SceneShape } from './theme-scene'

export interface Magician extends KidPlace {
  stance: KidStance
  // 0 on his head, 1 in his left hand.
  hatInHand: number
  // How the hat is turned in his hand, in degrees. 180 shows its opening.
  hatAngleInHand: number
  // The swing of the cape, for a kid of scale 1.
  capeSwing: number
}

export interface HatPlace extends Point {
  scale: number
  // In degrees.
  angle: number
}

export const MAGIC_COLOR = '#14b8a6'

const HAT_ON_HEAD = { x: 0, y: -20.4 }
const HEAD_TURN = 5

// The skeleton in a cape, with a bow tie, white gloves and a top hat.
export function drawMagician(magician: Magician): SceneShape[] {
  const kid = { ...placeKid(magician.stance, magician), handSize: 1.3 }
  const arms = reachWithArms(kid)
  const { body, hands } = drawKid(kid)
  const hat = drawTopHat(findHat(magician))

  const upperBody = [...body, ...drawBowTie(kid)]
  const gloves = [
    ...drawCuff(arms.left, kid.scale),
    ...drawCuff(arms.right, kid.scale),
    ...hands,
  ]

  return [...drawCape(kid, magician.capeSwing), ...upperBody, ...hat, ...gloves]
}

export function findHat(magician: Magician): HatPlace {
  const kid = placeKid(magician.stance, magician)
  const hand = reachWithArms(kid).left.end
  const onHead = placeOnHead(kid.neck, kid, HAT_ON_HEAD)
  const { hatInHand, hatAngleInHand, scale } = magician
  const headAngle = toDegrees(kid.headTilt) + HEAD_TURN

  return {
    ...mixPoints(onHead, hand, hatInHand),
    scale,
    angle: mix(headAngle, hatAngleInHand, hatInHand),
  }
}

// Drawn around the middle of its brim. Turned over, it shows its opening.
export function drawTopHat({ x, y, scale, angle }: HatPlace): SceneShape[] {
  const transform = `translate(${writePoint({ x, y })}) rotate(${round(angle)}) scale(${round(scale)})`
  const strokeWidth = findBoneLine(scale) / scale
  const isTurnedOver = Math.abs(angle) > 110

  const felt: SceneShape[] = [
    { path: HAT, fill: 'ink', stroke: 'ink', strokeWidth, transform },
    { path: BRIM, fill: 'ink', stroke: 'ink', strokeWidth, transform },
  ]
  const details: SceneShape[] = [
    { path: HAT_BAND, stroke: MAGIC_COLOR, strokeWidth: 3, transform },
    {
      path: HAT_SHINE,
      stroke: 'page',
      strokeWidth: 0.9,
      opacity: 0.7,
      transform,
    },
  ]

  if (isTurnedOver) {
    details.push({ path: OPENING, fill: MAGIC_COLOR, transform })
  }

  return [...drawStickerEdge(felt, strokeWidth), ...felt, ...details]
}

function drawCape(kid: KidPose, swing: number): SceneShape[] {
  const turn = round(-toDegrees(kid.lean))
  const transform = `translate(${writePoint(kid.neck)}) rotate(${turn}) scale(${round(kid.scale)})`
  const strokeWidth = findBoneLine(kid.scale) / kid.scale
  const left = round(-13 + swing)
  const right = round(13 + swing)
  const middle = round(swing)
  const outside = `M-6.4 0.6C-9 9 ${round(left + 1)} 18 ${left} 27Q${round(middle - 7)} 30 ${middle} 28Q${round(middle + 7)} 30 ${right} 27C${round(right - 1)} 18 9 9 6.4 0.6Z`
  const lining = `M-4.6 2C-6 10 ${round(left + 5)} 18 ${round(left + 3.4)} 25.4Q${round(middle - 5)} 27.6 ${middle} 26Q${round(middle + 5)} 27.6 ${round(right - 3.4)} 25.4C${round(right - 5)} 18 6 10 4.6 2Z`

  const cape: SceneShape = {
    path: outside,
    fill: 'ink',
    stroke: 'ink',
    strokeWidth,
    transform,
  }

  return [
    ...drawStickerEdge([cape], strokeWidth),
    cape,
    { path: lining, fill: MAGIC_COLOR, transform },
  ]
}

function drawBowTie(kid: KidPose): SceneShape[] {
  const turn = round(-toDegrees(kid.lean))
  const transform = `translate(${writePoint(kid.neck)}) rotate(${turn}) scale(${round(kid.scale)})`
  const strokeWidth = findBoneLine(kid.scale) / kid.scale

  return [
    {
      path: BOW_TIE,
      fill: MAGIC_COLOR,
      stroke: 'ink',
      strokeWidth,
      transform,
    },
    {
      path: drawOval({ x: 0, y: 2.4 }, 1.2, 1.2),
      fill: 'ink',
      transform,
    },
  ]
}

// The end of a glove, a short way up the arm.
function drawCuff({ joint, end }: Limb, scale: number): SceneShape[] {
  const line = findBoneLine(scale)
  const start = mixPoints(end, joint, 0.24)
  const stop = mixPoints(end, joint, 0.34)
  const path = `M${writePoint(start)}L${writePoint(stop)}`

  return [
    { path, stroke: 'ink', strokeWidth: 3.4 * scale + line },
    { path, stroke: 'page', strokeWidth: 3.4 * scale - line },
  ]
}

const HAT = 'M-9 0L-9.8 -15.4Q0 -18 9.8 -15.4L9 0Z'
const HAT_BAND = 'M-8.4 -2.6Q0 -0.8 8.4 -2.6'
const HAT_SHINE = 'M-6.6 -13L-6.2 -6.4'
const BRIM = 'M-15 -1C-12 2.6 12 2.6 15 -1C11 0.6 -11 0.6 -15 -1Z'
const OPENING = 'M-10.4 0.5C-7 2.6 7 2.6 10.4 0.5C7 1.2 -7 1.2 -10.4 0.5Z'
const BOW_TIE = 'M0 2.4L-6.4 -0.6V5.4ZM0 2.4L6.4 -0.6V5.4Z'
