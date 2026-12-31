import {
  drawLine,
  drawOval,
  type Limb,
  mixPoints,
  moveAlongAngle,
  reachWithTwoBones,
  writePoint,
} from './scene-motion'
import type { Point } from './spread-outlines'
import type { SceneShape } from './theme-scene/theme-scene'

// Where his hands and feet go. He has no face, so this is all he needs.
export interface StickPose {
  scale: number
  // In radians, away from upright.
  lean: number
  headTilt: number
  // Where the middle of his back is pushed to, at scale 1. Without it, his back
  // bends a little against the way he leans.
  backBend?: Point
  pelvis: Point
  neck: Point
  leftHand: Point
  rightHand: Point
  leftFoot: Point
  rightFoot: Point
}

interface StickJoints {
  head: Point
  headRadius: number
  neck: Point
  shoulders: Point
  waist: Point
  hips: Point
  leftArm: Limb
  rightArm: Limb
  leftLeg: Limb
  rightLeg: Limb
}

// All lengths are at scale 1. He stands about 47 high: the head is a seventh of
// that, the line a twentieth.
const STICK_LINE = 2.5
const HEAD_RADIUS = 3.8

const STICK_BONES = { arm: 13, leg: 12 }

// Hands and feet stay where the pose has them. The hips and the neck are higher
// than those of the kid, so arms and legs are longer.
const HIPS_ARE_HIGHER = 4
const NECK_IS_HIGHER = 5
const SHOULDERS_BELOW_NECK = 3
const HEAD_ABOVE_NECK = 4.6

const POLES = {
  leftElbow: { x: -1, y: 0.7, depth: 0.5 },
  rightElbow: { x: 1, y: 0.7, depth: 0.5 },
  leftKnee: { x: -1, y: -0.35, depth: 0.7 },
  rightKnee: { x: 1, y: -0.35, depth: 0.7 },
}

export function findStickJoints(kid: StickPose): StickJoints {
  const { scale, lean, headTilt, backBend = { x: lean * 6, y: 0 } } = kid
  const armLength = STICK_BONES.arm * scale
  const legLength = STICK_BONES.leg * scale

  const hips = moveAlongAngle(kid.pelvis, lean, -HIPS_ARE_HIGHER * scale)
  const neck = moveAlongAngle(kid.neck, lean, -NECK_IS_HIGHER * scale)
  const shoulders = moveAlongAngle(neck, lean, SHOULDERS_BELOW_NECK * scale)
  const middle = mixPoints(hips, neck, 0.45)

  return {
    head: moveAlongAngle(neck, -headTilt, -HEAD_ABOVE_NECK * scale),
    headRadius: HEAD_RADIUS * scale,
    neck,
    shoulders,
    waist: {
      x: middle.x + backBend.x * scale,
      y: middle.y + backBend.y * scale,
    },
    hips,
    leftArm: reachWithTwoBones({
      start: shoulders,
      target: kid.leftHand,
      boneLength: armLength,
      pole: POLES.leftElbow,
    }),
    rightArm: reachWithTwoBones({
      start: shoulders,
      target: kid.rightHand,
      boneLength: armLength,
      pole: POLES.rightElbow,
    }),
    leftLeg: reachWithTwoBones({
      start: hips,
      target: kid.leftFoot,
      boneLength: legLength,
      pole: POLES.leftKnee,
    }),
    rightLeg: reachWithTwoBones({
      start: hips,
      target: kid.rightFoot,
      boneLength: legLength,
      pole: POLES.rightKnee,
    }),
  }
}

// The hands are a layer of their own, so they can hold something.
export function drawStickFigure(kid: StickPose): {
  body: SceneShape[]
  hands: SceneShape[]
} {
  const joints = findStickJoints(kid)
  const { head, headRadius, neck, waist, hips, leftArm, rightArm } = joints
  const strokeWidth = STICK_LINE * kid.scale
  const fistRadius = strokeWidth * 0.62

  const back = `M${writePoint(hips)}Q${writePoint(waist)} ${writePoint(neck)}L${writePoint(head)}`
  const limbs = [leftArm, rightArm, joints.leftLeg, joints.rightLeg].map(
    drawStickLimb,
  )

  return {
    body: [
      { path: `${back}${limbs.join('')}`, stroke: 'ink', strokeWidth },
      { path: drawOval(head, headRadius, headRadius), fill: 'ink' },
    ],
    hands: [
      { path: drawOval(leftArm.end, fistRadius, fistRadius), fill: 'ink' },
      { path: drawOval(rightArm.end, fistRadius, fistRadius), fill: 'ink' },
    ],
  }
}

function drawStickLimb({ start, joint, end }: Limb): string {
  return drawLine([start, joint, end])
}
