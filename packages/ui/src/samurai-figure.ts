import { drawStickerEdge } from './figure-parts'
import { drawRibbon } from './flying-ribbon'
import {
  type KidPlace,
  type KidStance,
  placeFromPelvis,
  placeKid,
} from './kid-stance'
import {
  clamp,
  drawLine,
  mixPoints,
  moveAlongAngle,
  round,
  toDegrees,
  writePoint,
} from './scene-motion'
import {
  drawKid,
  findBoneLine,
  type KidPose,
  placeOnHead,
  reachWithLegs,
} from './skeleton-kid'
import type { Point } from './spread-outlines'
import type { SceneShape } from './theme-scene'

export interface Samurai extends KidPlace {
  stance: KidStance
  sword: SwordPlace
  // The wind in the two ends of the headband, for a kid of scale 1.
  wind: Point
  wavePhase: number
}

export interface SwordPlace {
  // In degrees: 0 points the blade to the right, 90 down.
  angle: number
  // 0 is all the way in the sheath, 1 all the way out.
  drawnOut: number
  // 0 follows the sheath, 1 follows the right hand of the stance.
  freedom: number
}

export const BAND_COLOR = '#e5484d'
const STRAW_COLOR = '#e0b15a'
const BLADE_COLOR = '#fafafa'

// The sheath sits in the belt at the left hip and points down and outwards.
const SHEATH_MOUTH = { x: -3.4, y: -2.4 }
export const SHEATH_ANGLE = 152
const SHEATH_LENGTH = 29
const HAND_TO_GUARD = 3.6

export function drawSamurai(samurai: Samurai): SceneShape[] {
  const { scale } = samurai
  const kid = poseSamurai(samurai)
  const { body, hands } = drawKid(kid)
  const line = findBoneLine(scale)
  const sheath = drawSheath(samurai, line)
  const sword = drawSword(samurai, findSwordHand(samurai), line)
  const trousers = drawTrousers(kid, line)
  const sandals = drawSandals(kid, line)
  const headband = drawHeadband(samurai, kid, line)
  const topknot = drawTopknot(kid, line)
  const clothes = [...sandals, ...trousers]
  const weapons = [...sword, ...sheath]

  return [
    ...drawOuterEdge([...clothes, ...weapons, ...headband, topknot], scale),
    ...headband,
    ...body,
    topknot,
    drawForeheadBand(kid, line),
    drawBrows(kid, line),
    ...clothes,
    ...drawOuterEdge(weapons, scale),
    ...weapons,
    ...hands,
  ]
}

export function poseSamurai(samurai: Samurai): KidPose {
  const kid = placeKid(samurai.stance, samurai)

  return { ...kid, rightHand: findSwordHand(samurai) }
}

// While the sword is in the sheath, or on its way, the hand follows the sheath.
export function findSwordHand(samurai: Samurai): Point {
  const { sword, stance } = samurai
  const out = (Math.PI * (SHEATH_ANGLE + 180)) / 180
  const distance = HAND_TO_GUARD + sword.drawnOut * SHEATH_LENGTH

  const alongSheath = {
    x: SHEATH_MOUTH.x + Math.cos(out) * distance,
    y: SHEATH_MOUTH.y + Math.sin(out) * distance,
  }
  const hand = mixPoints(alongSheath, stance.rightHand, sword.freedom)

  return placeFromPelvis(samurai, hand)
}

function drawOuterEdge(shapes: SceneShape[], scale: number): SceneShape[] {
  return shapes.flatMap(function drawEdge(shape) {
    const own = readOwnScale(shape, scale)

    return drawStickerEdge([shape], findBoneLine(scale) / own)
  })
}

// Shapes with a transform are drawn at scale 1 and enlarged afterwards.
function readOwnScale({ transform }: SceneShape, scale: number): number {
  if (transform == null) {
    return 1
  }

  return scale
}

function drawSword(
  { sword, scale }: Samurai,
  hand: Point,
  line: number,
): SceneShape[] {
  const transform = `translate(${writePoint(hand)}) rotate(${round(sword.angle)}) scale(${round(scale)})`
  const strokeWidth = line / scale

  return [
    { path: BLADE, transform, fill: BLADE_COLOR, stroke: 'ink', strokeWidth },
    {
      path: BLADE_LIGHT,
      transform,
      stroke: 'ink',
      strokeWidth: strokeWidth / 2,
      opacity: 0.45,
    },
    { path: GRIP, transform, fill: 'ink', stroke: 'ink', strokeWidth },
    { path: GRIP_WRAP, transform, fill: BAND_COLOR },
    { path: GUARD, transform, fill: STRAW_COLOR, stroke: 'ink', strokeWidth },
  ]
}

function drawSheath(samurai: Samurai, line: number): SceneShape[] {
  const mouth = placeFromPelvis(samurai, SHEATH_MOUTH)
  const scale = round(samurai.scale)
  const transform = `translate(${writePoint(mouth)}) rotate(${SHEATH_ANGLE}) scale(${scale})`
  const strokeWidth = line / samurai.scale

  return [
    { path: SHEATH, transform, fill: 'ink', stroke: 'ink', strokeWidth },
    { path: SHEATH_CORD, transform, fill: STRAW_COLOR },
  ]
}

// Wide pleated trousers. They follow the knees and leave the feet free.
function drawTrousers(kid: KidPose, line: number): SceneShape[] {
  const { pelvis, scale, leftFoot, rightFoot } = kid
  const { left, right } = reachWithLegs(kid)

  function place(x: number, y: number): Point {
    return { x: pelvis.x + x * scale, y: pelvis.y + y * scale }
  }

  function placeAtFoot(foot: Point, x: number): Point {
    return { x: foot.x + x * scale, y: foot.y - 3 * scale }
  }

  const leftKnee = { x: left.joint.x - 3.4 * scale, y: left.joint.y }
  const rightKnee = { x: right.joint.x + 3.4 * scale, y: right.joint.y }
  const leftHem = [placeAtFoot(leftFoot, -5), placeAtFoot(leftFoot, 3.4)]
  const rightHem = [placeAtFoot(rightFoot, -3.4), placeAtFoot(rightFoot, 5)]
  const crotch = place(0, 7)

  const outline = [
    `M${writePoint(place(-4.6, -2))}`,
    `Q${writePoint(leftKnee)} ${writePoint(leftHem[0] ?? crotch)}`,
    `L${writePoint(leftHem[1] ?? crotch)}`,
    `L${writePoint(crotch)}`,
    `L${writePoint(rightHem[0] ?? crotch)}`,
    `L${writePoint(rightHem[1] ?? crotch)}`,
    `Q${writePoint(rightKnee)} ${writePoint(place(4.6, -2))}Z`,
  ].join('')

  const pleats = [
    drawLine([place(-2.4, 2), placeAtFoot(leftFoot, -1.6)]),
    drawLine([place(2.4, 2), placeAtFoot(rightFoot, 1.6)]),
  ].join('')

  const belt = drawLine([place(-4.2, -1.4), place(4.2, -1.4)])

  return [
    { path: outline, fill: 'ink', stroke: 'ink', strokeWidth: line },
    { path: pleats, stroke: 'page', strokeWidth: line * 0.6, opacity: 0.6 },
    { path: belt, stroke: BAND_COLOR, strokeWidth: 2.4 * scale },
  ]
}

// Straw sandals: a thick sole, and a strap over the toes.
function drawSandals(kid: KidPose, line: number): SceneShape[] {
  return [kid.leftFoot, kid.rightFoot].flatMap(function drawSandal(foot) {
    const { scale } = kid
    const heel = moveAlongAngle(foot, foot.toeAngle, -2.6 * scale)
    const toe = moveAlongAngle(foot, foot.toeAngle, 5.4 * scale)
    const strapEnd = moveAlongAngle(foot, foot.toeAngle, 3.6 * scale)
    const down = 1.6 * scale
    const sole = drawLine([
      { x: heel.x, y: heel.y + down },
      { x: toe.x, y: toe.y + down },
    ])
    const strap = drawLine([
      { x: foot.x, y: foot.y - 1.6 * scale },
      { x: strapEnd.x, y: strapEnd.y + down / 2 },
    ])

    return [
      { path: sole, stroke: 'ink', strokeWidth: 2.2 * scale + line * 1.4 },
      { path: sole, stroke: STRAW_COLOR, strokeWidth: 2.2 * scale },
      { path: strap, stroke: BAND_COLOR, strokeWidth: 1.5 * scale },
    ] satisfies SceneShape[]
  })
}

function placeHeadShape(kid: KidPose): string {
  const turn = round(toDegrees(kid.headTilt))

  return `translate(${writePoint(kid.neck)}) rotate(${turn}) scale(${round(kid.scale)})`
}

function drawForeheadBand(kid: KidPose, line: number): SceneShape {
  return {
    path: FOREHEAD_BAND,
    transform: placeHeadShape(kid),
    fill: BAND_COLOR,
    stroke: 'ink',
    strokeWidth: line / kid.scale,
  }
}

// They come down a little while the eyes are closed.
function drawBrows(kid: KidPose, line: number): SceneShape {
  return {
    path: BROWS,
    transform: `${placeHeadShape(kid)} translate(${round(kid.look.x * 1.5)} ${round(1 - kid.eyesOpen)})`,
    stroke: 'ink',
    strokeWidth: (line / kid.scale) * 1.5,
  }
}

function drawTopknot(kid: KidPose, line: number): SceneShape {
  return {
    path: TOPKNOT,
    transform: placeHeadShape(kid),
    fill: 'ink',
    stroke: 'ink',
    strokeWidth: line / kid.scale,
  }
}

// The knot sits behind the head, so both ends come out from behind it.
function drawHeadband(
  { wind, wavePhase, scale }: Samurai,
  kid: KidPose,
  line: number,
): SceneShape[] {
  const side = clamp(wind.x / 8, -1, 1)
  const knot = placeOnHead(kid.neck, kid, { x: 10.6 * side, y: -17.4 })
  const ribbon = {
    knot,
    wave: 3.4 * scale,
    width: 3.6 * scale,
    color: BAND_COLOR,
    lineWidth: line,
  } as const

  return [
    drawRibbon({
      ...ribbon,
      wind: { x: wind.x * 0.8 * scale, y: (wind.y + 7) * scale },
      phase: wavePhase + 1.4,
    }),
    drawRibbon({
      ...ribbon,
      wind: { x: wind.x * scale, y: wind.y * scale },
      phase: wavePhase,
    }),
  ]
}

const FOREHEAD_BAND =
  'M-12 -16.2Q0 -18.6 12 -16.2Q11.2 -18.6 9.4 -20.2Q0 -22.8 -9.4 -20.2Q-11.2 -18.6 -12 -16.2Z'
const TOPKNOT =
  'M-3.6 -21.8C-3.8 -24 -2 -24.6 -2 -25.6C-6 -26.4 -6.6 -30.4 -3 -30.6C1 -30.9 6.4 -30.6 7.2 -27.8C7.4 -26 4.6 -25.4 2 -25.6C2 -24.6 3.8 -24 3.6 -21.8Z'

// The sword points to the right, with the hand at 0 0.
const GRIP = 'M-9.4 0.3Q-3 -1.5 3.2 -1.2V1.2Q-3 0.9 -9 2.3Z'
const GRIP_WRAP =
  'M-8 1.1L-6.8 0L-5.6 0.5L-6.8 1.4ZM-4.8 0.2L-3.6 -0.7L-2.4 0L-3.6 0.9Z'
const GUARD = 'M3 -3H4.8V3H3Z'
const BLADE = 'M4.8 -1Q19 -0.8 33 -3.6Q32 -1.6 29.8 -0.9Q17 1.6 4.8 1Z'
const BLADE_LIGHT = 'M6.4 0.2Q18 0.5 29.4 -1.9'

const SHEATH = 'M0 -1.6Q14 -1.4 28.4 -3.9Q30.2 -3.5 29.6 -1.8Q15 1.9 0 1.6Z'
const SHEATH_CORD =
  'M4 -1.7H6V1.7H4ZM7.4 -1.7H8.6V1.7H7.4ZM26 -3.5L28.4 -3.9Q30.2 -3.5 29.6 -1.8L26.4 -0.9Z'

const BROWS = 'M-8.4 -15.9L-3.2 -14.6M8.4 -15.9L3.2 -14.6'
