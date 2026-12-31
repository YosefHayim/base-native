import { keepBetween } from '../device/keep-between'
import { drawStickerEdge } from './figure-parts'
import {
  drawLine,
  drawOval,
  type Limb,
  moveAlongAngle,
  reachWithTwoBones,
  round,
  toDegrees,
  writePoint,
} from './scene-motion'
import type { Point } from './spread-outlines'
import type { SceneShape } from './theme-scene/theme-scene'

interface KidFoot extends Point {
  toeAngle: number
}

// Everything that is needed to draw the kid at one moment.
export interface KidPose {
  pelvis: Point
  neck: Point
  lean: number
  scale: number
  torsoShare: number
  headTilt: number
  leftShoulder: Point
  rightShoulder: Point
  leftHand: Point
  rightHand: Point
  leftFoot: KidFoot
  rightFoot: KidFoot
  // Inside the button the kid is cut off here.
  lowestY: number
  clipHalfWidth: number
  isInTheAir: boolean
  look: Point
  eyesOpen: number
  mouthOpen: number
  hairLift: number
  isHandOpen: boolean
  handSize: number
}

// How the body leans and how large it is.
export interface KidBody {
  lean: number
  scale: number
  torsoShare: number
}

interface HandDrawing {
  arm: Limb
  scale: number
  size: number
  isOpen: boolean
}

interface EyePlace extends Point {
  look: Point
  eyesOpen: number
}

const LINE = 1.5
const SHARE_OF_EDGE = 0.9

// How much the kid grows on its way out of the button of a phone.
export const KID_OUTSIDE_SCALE = 1.6

// The bones at scale 1, measured from the neck or the pelvis.
export const BONES = {
  torso: 15,
  shoulderAcross: 5.6,
  shoulderDown: 1.6,
  hipAcross: 3,
  arm: 12.5,
  leg: 9.5,
  foot: 3.6,
}

const POLES = {
  leftElbow: { x: -1, y: 0.7, depth: 0.5 },
  rightElbow: { x: 1, y: 0.7, depth: 0.5 },
  leftKnee: { x: -1, y: -0.35, depth: 0.7 },
  rightKnee: { x: 1, y: -0.35, depth: 0.7 },
}

export function findNeck(pelvis: Point, body: KidBody): Point {
  return moveAlongAngle(
    pelvis,
    body.lean,
    -BONES.torso * body.scale * body.torsoShare,
  )
}

// The left side is -1, the right side 1.
export function findShoulder(
  neck: Point,
  { lean, scale }: KidBody,
  side: number,
): Point {
  const across = side * BONES.shoulderAcross * scale
  const down = BONES.shoulderDown * scale

  return {
    x: neck.x + Math.cos(lean) * across + Math.sin(lean) * down,
    y: neck.y - Math.sin(lean) * across + Math.cos(lean) * down,
  }
}

export function findHip(
  pelvis: Point,
  { lean, scale }: KidBody,
  side: number,
): Point {
  const across = side * BONES.hipAcross * scale

  return {
    x: pelvis.x + Math.cos(lean) * across,
    y: pelvis.y - Math.sin(lean) * across,
  }
}

export function placeOnHead(
  neck: Point,
  { headTilt, scale }: { headTilt: number; scale: number },
  place: Point,
): Point {
  return {
    x:
      neck.x +
      (Math.cos(headTilt) * place.x - Math.sin(headTilt) * place.y) * scale,
    y:
      neck.y +
      (Math.sin(headTilt) * place.x + Math.cos(headTilt) * place.y) * scale,
  }
}

export function reachWithArms(kid: KidPose) {
  const boneLength = BONES.arm * kid.scale

  return {
    left: reachWithTwoBones({
      start: kid.leftShoulder,
      target: kid.leftHand,
      boneLength,
      pole: POLES.leftElbow,
    }),
    right: reachWithTwoBones({
      start: kid.rightShoulder,
      target: kid.rightHand,
      boneLength,
      pole: POLES.rightElbow,
    }),
  }
}

export function reachWithLegs(kid: KidPose) {
  const boneLength = BONES.leg * kid.scale

  return {
    left: reachWithTwoBones({
      start: findHip(kid.pelvis, kid, -1),
      target: kid.leftFoot,
      boneLength,
      pole: POLES.leftKnee,
    }),
    right: reachWithTwoBones({
      start: findHip(kid.pelvis, kid, 1),
      target: kid.rightFoot,
      boneLength,
      pole: POLES.rightKnee,
    }),
  }
}

// The hands come on their own, because they hold the rim of the button from the
// outside while the body is still inside.
export function drawKid(kid: KidPose): {
  body: SceneShape[]
  hands: SceneShape[]
} {
  const arms = reachWithArms(kid)
  const legs = reachWithLegs(kid)

  const { scale } = kid
  const edge = findBoneLine(scale) * SHARE_OF_EDGE

  const limbsBehind = [
    drawLimb(drawLeg(legs.left, kid.leftFoot, scale), scale),
    drawLimb(drawLeg(legs.right, kid.rightFoot, scale), scale),
    drawLimb(drawArm(arms.left), scale),
  ]
  const rightArm = drawLimb(drawArm(arms.right), scale)
  const torso = drawTorso(kid)
  const head = drawHead(kid)
  const [hair, skull] = head

  // All edges lie below all bones, so no bone is cut by the edge of another.
  const body = [
    ...drawStickerEdge([...limbsBehind, rightArm], edge),
    ...drawStickerEdge([...torso, hair, skull], edge / scale),
    ...limbsBehind,
    ...torso,
    ...head,
    rightArm,
  ]

  const drawnHands = [
    ...drawHand({
      arm: arms.left,
      scale: kid.scale,
      size: kid.handSize,
      isOpen: false,
    }),
    ...drawHand({
      arm: arms.right,
      scale: kid.scale,
      size: kid.handSize,
      isOpen: kid.isHandOpen,
    }),
  ]

  return { body, hands: [...drawStickerEdge(drawnHands, edge), ...drawnHands] }
}

// The bones are as thin as every line around the button. A larger kid has
// stronger ones.
export function findBoneLine(scale: number): number {
  return LINE * Math.max(scale / KID_OUTSIDE_SCALE, 1)
}

function drawArm({ start, joint, end }: Limb): string {
  return drawLine([start, joint, end])
}

function drawLeg(leg: Limb, foot: KidFoot, scale: number): string {
  const toe = moveAlongAngle(leg.end, foot.toeAngle, BONES.foot * scale)

  return drawLine([leg.start, leg.joint, leg.end, toe])
}

function drawLimb(path: string, scale: number): SceneShape {
  return { path, stroke: 'ink', strokeWidth: findBoneLine(scale) }
}

function drawTorso({ neck, lean, scale, torsoShare }: KidPose): SceneShape[] {
  const turn = round(-toDegrees(lean))
  const size = `${round(scale)} ${round(scale * torsoShare)}`
  const transform = `translate(${writePoint(neck)}) rotate(${turn}) scale(${size})`
  const strokeWidth = findBoneLine(scale) / scale

  return RIBS.map(function drawRib(path) {
    return { path, transform, stroke: 'ink', strokeWidth }
  })
}

function drawHead(
  kid: KidPose,
): [hair: SceneShape, skull: SceneShape, ...face: SceneShape[]] {
  const { neck, headTilt, scale, look, eyesOpen, mouthOpen, hairLift } = kid
  const faceX = look.x * 1.5
  const faceY = look.y * 1.1
  const turn = round(toDegrees(headTilt))
  const transform = `translate(${writePoint(neck)}) rotate(${turn}) scale(${round(scale)})`
  const strokeWidth = findBoneLine(scale) / scale
  const line = { transform, stroke: 'ink', strokeWidth } as const
  const eye = { y: -11.9 + faceY, look, eyesOpen }
  const nose = `M${round(faceX * 1.2)} ${round(faceY - 8.1)}l1.2 1.9h-2.4Z`

  const face: SceneShape[] = [
    { path: nose, fill: 'ink' },
    ...drawEye({ ...eye, x: -5.2 + faceX }, strokeWidth),
    ...drawEye({ ...eye, x: 5.2 + faceX }, strokeWidth),
    drawMouth({ x: faceX, y: -4.1 + faceY * 0.6 }, mouthOpen, strokeWidth),
  ]

  return [
    { path: drawHair(hairLift), ...line },
    { path: SKULL, fill: 'page', ...line },
    ...face.map(function placeOnNeck(shape) {
      return { ...shape, transform }
    }),
  ]
}

function drawHair(hairLift: number): string {
  const firstBend = `${round(0.6 - hairLift)} ${round(-28 - hairLift * 2.4)}`
  const tip = `${round(4.4 - hairLift * 2)} ${round(-27 - hairLift * 3)}`

  return `M-1 -22.8C-1.6 -26 ${firstBend} ${tip}`
}

// Closed eyes are a friendly arc, never a slit.
function drawEye(
  { x, y, look, eyesOpen }: EyePlace,
  strokeWidth: number,
): SceneShape[] {
  if (eyesOpen < 0.5) {
    const left = `${round(x - 2.8)} ${round(y + 1)}`
    const top = `${round(x)} ${round(y - 2.8)}`
    const right = `${round(x + 2.8)} ${round(y + 1)}`

    return [{ path: `M${left}Q${top} ${right}`, stroke: 'ink', strokeWidth }]
  }

  const height = Math.min(3.7 * eyesOpen, 4.3)
  const glintSize = keepBetween((eyesOpen - 0.4) * 2.6, 0, 1.25)

  const glint = {
    x: x + look.x * 1.2,
    y: y - 0.8 * eyesOpen + look.y * 1.4 * eyesOpen,
  }

  return [
    { path: drawOval({ x, y }, 3.1, height), fill: 'ink' },
    { path: drawOval(glint, glintSize, glintSize), fill: 'page' },
  ]
}

function drawMouth(
  { x, y }: Point,
  mouthOpen: number,
  strokeWidth: number,
): SceneShape {
  const depth = 1.2 + mouthOpen * 2.6
  const left = `${round(x - 2.4)} ${round(y)}`
  const middle = `${round(x)} ${round(y + depth)}`
  const right = `${round(x + 2.4)} ${round(y)}`
  const smile = `M${left}Q${middle} ${right}`

  if (mouthOpen > 0.25) {
    return { path: `${smile}Z`, fill: 'ink', stroke: 'ink', strokeWidth }
  }

  return { path: smile, stroke: 'ink', strokeWidth }
}

function drawHand({ arm, scale, size, isOpen }: HandDrawing): SceneShape[] {
  if (size < 0.1) {
    return []
  }

  const hand = arm.end
  const palmRadius = 2.3 * scale * size
  const line = { stroke: 'ink', strokeWidth: findBoneLine(scale) } as const

  const palm: SceneShape = {
    path: drawOval(hand, palmRadius, palmRadius),
    fill: 'page',
    ...line,
  }

  if (isOpen == false) {
    return [palm]
  }

  const armTurn = Math.atan2(hand.x - arm.joint.x, hand.y - arm.joint.y)

  const fingers = FINGER_ANGLES.map(function drawFinger(spread) {
    const knuckle = moveAlongAngle(hand, armTurn + spread, 2.3 * scale)
    const tip = moveAlongAngle(hand, armTurn + spread, 5.4 * scale)

    return drawLine([knuckle, tip])
  })

  return [{ path: fingers.join(''), ...line }, palm]
}

const FINGER_ANGLES = [-0.6, 0, 0.6]

// Backbone, collar, two ribs and the pelvis, hanging from the neck.
const RIBS = [
  'M0 -1V15',
  'M-5.6 1.6Q0 0.4 5.6 1.6',
  'M-5.4 5Q0 8.6 5.4 5',
  'M-4.4 9Q0 12 4.4 9',
  'M-3.8 13.6Q-3.4 16.4 0 16.4Q3.4 16.4 3.8 13.6',
]

const SKULL = [
  'M-7 -2C-7.2 -3.4 -7.6 -4.5 -8.9 -5.6C-11.2 -7.5 -12.4 -9.8 -12.4 -12.6',
  'C-12.4 -19 -7 -23 0 -23C7 -23 12.4 -19 12.4 -12.6',
  'C12.4 -9.8 11.2 -7.5 8.9 -5.6C7.6 -4.5 7.2 -3.4 7 -2',
  'C6.8 -0.6 5.8 0 4.4 0H-4.4C-5.8 0 -6.8 -0.6 -7 -2Z',
].join('')
