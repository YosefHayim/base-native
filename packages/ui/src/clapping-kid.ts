import { drawStickerEdge } from './figure-parts'
import { type MoonPlace, placeOnMoon } from './moon-bed'
import {
  drawLine,
  drawOval,
  type Limb,
  moveAlongAngle,
  round,
  writePoint,
} from './scene-motion'
import {
  BONES,
  drawKid,
  findBoneLine,
  findNeck,
  findShoulder,
  type KidPose,
  placeOnHead,
  reachWithArms,
} from './skeleton-kid'
import type { Point } from './spread-outlines'
import type { SceneShape } from './theme-scene'

// Where a hand is, and where its fingers point. Straight up is 0, in degrees.
export interface KidHand extends Point {
  turn: number
}

// The kid on the moon. All places are measured from the middle of the moon.
export interface LyingKid {
  leftHand: KidHand
  rightHand: KidHand
  // In degrees, away from the pillow.
  headLift: number
  backLift: number
  // Where the hanging foot swings to, in degrees.
  footSwing: number
  look: Point
  eyesOpen: number
  mouthOpen: number
  hairLift: number
}

const PELVIS = { x: 13, y: 5 }
const BACK_LEAN = 58
const HEAD_LEAN = -34
const STANDING_FOOT = { x: 17.4, y: 6.2 }
const HANGING_KNEE = { x: 24, y: -1.4 }
const EYE = { across: 5.2, down: -11.9 }
const HAND_SIZE = 1.25

const TO_RADIANS = Math.PI / 180

export function lieDown(moon: MoonPlace, kid: LyingKid): KidPose {
  const { scale, rock } = moon
  const body = {
    lean: (BACK_LEAN - kid.backLift - rock) * TO_RADIANS,
    scale,
    torsoShare: 1,
  }
  const pelvis = placeOnMoon(moon, PELVIS)
  const neck = findNeck(pelvis, body)

  const hangingKnee = placeOnMoon(moon, HANGING_KNEE)
  const shinAngle = (kid.footSwing - rock) * TO_RADIANS
  const hangingFoot = moveAlongAngle(hangingKnee, shinAngle, BONES.leg * scale)

  return {
    ...body,
    pelvis,
    neck,
    headTilt: (HEAD_LEAN + kid.headLift + rock) * TO_RADIANS,
    leftShoulder: findShoulder(neck, body, -1),
    rightShoulder: findShoulder(neck, body, 1),
    leftHand: placeOnMoon(moon, kid.leftHand),
    rightHand: placeOnMoon(moon, kid.rightHand),
    leftFoot: {
      ...placeOnMoon(moon, STANDING_FOOT),
      toeAngle: (100 - rock) * TO_RADIANS,
    },
    rightFoot: { ...hangingFoot, toeAngle: shinAngle + 1.2 },
    lowestY: Number.MAX_SAFE_INTEGER,
    clipHalfWidth: Number.MAX_SAFE_INTEGER,
    isInTheAir: false,
    look: kid.look,
    eyesOpen: kid.eyesOpen,
    mouthOpen: kid.mouthOpen,
    hairLift: kid.hairLift,
    isHandOpen: false,
    // The hands are drawn here, flat enough to clap.
    handSize: 0,
  }
}

export function drawClappingKid(moon: MoonPlace, kid: LyingKid): SceneShape[] {
  const pose = lieDown(moon, kid)
  const arms = reachWithArms(pose)

  return [
    ...drawKid(pose).body,
    ...drawForearm({ moon, hand: kid.leftHand, arm: arms.left, side: 1 }),
    ...drawForearm({ moon, hand: kid.rightHand, arm: arms.right, side: -1 }),
  ]
}

// Where the hands go to cover the eye holes.
export function findEyes({
  headLift,
  backLift,
}: Pick<LyingKid, 'headLift' | 'backLift'>): { left: Point; right: Point } {
  const lean = (BACK_LEAN - backLift) * TO_RADIANS
  const neck = findNeck(PELVIS, { lean, scale: 1, torsoShare: 1 })
  const head = { headTilt: (HEAD_LEAN + headLift) * TO_RADIANS, scale: 1 }

  return {
    left: placeOnHead(neck, head, { x: -EYE.across, y: EYE.down }),
    right: placeOnHead(neck, head, { x: EYE.across, y: EYE.down }),
  }
}

// From the elbow to the finger tips. With a side of 1 the thumb is on the left.
function drawForearm({
  moon,
  hand,
  arm,
  side,
}: {
  moon: MoonPlace
  hand: KidHand
  arm: Limb
  side: number
}): SceneShape[] {
  const lineWidth = findBoneLine(moon.scale)
  const forearm: SceneShape = {
    path: drawLine([arm.joint, arm.end]),
    stroke: 'ink',
    strokeWidth: lineWidth,
  }

  const scale = moon.scale * HAND_SIZE
  const turn = round(hand.turn + moon.rock)
  const size = `${round(scale * side)} ${round(scale)}`
  const line = {
    transform: `translate(${writePoint(arm.end)}) rotate(${turn}) scale(${size})`,
    stroke: 'ink',
    strokeWidth: lineWidth / scale,
  } as const

  const flatHand: SceneShape[] = [
    { path: FINGERS, ...line },
    { path: PALM, fill: 'page', ...line },
  ]

  return [
    ...drawStickerEdge([forearm], moon.scale * EDGE),
    ...drawStickerEdge(flatHand, EDGE),
    forearm,
    ...flatHand,
  ]
}

const EDGE = 0.7

// A flat hand seen a little from the side, so two of them can meet.
const PALM = drawOval({ x: 0, y: -1.2 }, 2, 2.6)

// Three fingers and a thumb. The other hand is on the left.
const FINGERS = [
  'M-0.9 -3.8L-1 -7.4',
  'M0.6 -3.8L1.1 -7.9',
  'M1.7 -2.8L3.2 -6.2',
  'M-1.6 -2.4L-3 -4.4',
].join('')
