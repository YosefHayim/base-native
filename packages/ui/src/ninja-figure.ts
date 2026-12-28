import { drawStickerEdge } from './figure-parts'
import { drawRibbon } from './flying-ribbon'
import { type KidPlace, type KidStance, placeKid } from './kid-stance'
import {
  clamp,
  drawLine,
  drawOval,
  type Limb,
  mixPoints,
  moveAlongAngle,
  round,
  toDegrees,
  writePoint,
} from './scene-motion'
import {
  findBoneLine,
  type KidPose,
  placeOnHead,
  reachWithArms,
  reachWithLegs,
} from './skeleton-kid'
import type { Point } from './spread-outlines'
import type { SceneShape } from './theme-scene'

export interface Ninja extends KidPlace {
  stance: KidStance
  // 180 when it runs with its head down along the upper edge.
  rolled: number
  // The wind in the scarf, for a kid of scale 1.
  wind: Point
  wavePhase: number
}

export const SCARF_COLOR = '#6e6ade'
const SUIT_LINE = 3.7
const SLEEVE_SHARE = 0.72

// The same bones as the skeleton, in a black suit. Only the hole for the eyes
// and the bare hands show who is in there.
export function drawNinja(ninja: Ninja): SceneShape[] {
  const kid = placeKid(ninja.stance, ninja)
  const line = findBoneLine(kid.scale)
  const arms = reachWithArms(kid)
  const legs = reachWithLegs(kid)

  const legsAndFeet = [
    ...drawTrouserLeg(legs.left, kid.leftFoot, kid.scale),
    ...drawTrouserLeg(legs.right, kid.rightFoot, kid.scale),
  ]
  const leftArm = drawSleeve(arms.left, kid.scale, line)
  const rightArm = drawSleeve(arms.right, kid.scale, line)
  const jacket = drawJacket(kid, line)
  const hood = drawHood(kid, line)
  const scarf = drawScarf(ninja, kid, line)
  const allParts = [
    ...scarf,
    ...legsAndFeet,
    ...leftArm,
    ...jacket,
    ...rightArm,
    ...hood,
  ]

  const shapes = [
    ...allParts.flatMap(function drawEdge(shape) {
      let ownScale = 1

      if (shape.transform != null) {
        ownScale = kid.scale
      }

      return drawStickerEdge([shape], line / ownScale)
    }),
    ...allParts,
    ...drawFace(kid, line),
  ]

  return rollOver(shapes, ninja)
}

function rollOver(
  shapes: SceneShape[],
  { pelvis, rolled }: Ninja,
): SceneShape[] {
  if (rolled == 0) {
    return shapes
  }

  const roll = `rotate(${round(rolled)} ${writePoint(pelvis)})`

  return shapes.map(function rollShape(shape) {
    if (shape.transform == null) {
      return { ...shape, transform: roll }
    }

    return { ...shape, transform: `${roll} ${shape.transform}` }
  })
}

function drawTrouserLeg(
  leg: Limb,
  foot: KidPose['leftFoot'],
  scale: number,
): SceneShape[] {
  const toe = moveAlongAngle(leg.end, foot.toeAngle, 4.4 * scale)
  const cloth = drawLine([leg.start, leg.joint, leg.end])
  const shoe = drawLine([leg.end, toe])
  const wrapStart = mixPoints(leg.joint, leg.end, 0.62)
  const wrap = drawLine([wrapStart, mixPoints(leg.joint, leg.end, 0.7)])

  return [
    { path: cloth, stroke: 'ink', strokeWidth: SUIT_LINE * scale },
    { path: shoe, stroke: 'ink', strokeWidth: 3 * scale },
    { path: wrap, stroke: SCARF_COLOR, strokeWidth: 3.2 * scale },
  ]
}

// The sleeve ends early, so the bone of the arm looks out of it.
function drawSleeve(arm: Limb, scale: number, line: number): SceneShape[] {
  const cuff = mixPoints(arm.joint, arm.end, SLEEVE_SHARE)
  const palm = 2.4 * scale

  return [
    { path: drawLine([cuff, arm.end]), stroke: 'ink', strokeWidth: line },
    {
      path: drawLine([arm.start, arm.joint, cuff]),
      stroke: 'ink',
      strokeWidth: (SUIT_LINE - 0.6) * scale,
    },
    {
      path: drawOval(arm.end, palm, palm),
      fill: 'page',
      stroke: 'ink',
      strokeWidth: line,
    },
  ]
}

function drawJacket(kid: KidPose, line: number): SceneShape[] {
  const turn = round(-toDegrees(kid.lean))
  const size = `${round(kid.scale)} ${round(kid.scale * kid.torsoShare)}`
  const transform = `translate(${writePoint(kid.neck)}) rotate(${turn}) scale(${size})`
  const strokeWidth = line / kid.scale

  return [
    { path: JACKET, transform, fill: 'ink', stroke: 'ink', strokeWidth },
    {
      path: COLLAR,
      transform,
      stroke: 'page',
      strokeWidth: strokeWidth * 0.8,
    },
    { path: BELT, transform, stroke: SCARF_COLOR, strokeWidth: 2.2 },
  ]
}

function writeHeadPlace(kid: KidPose): string {
  const turn = round(toDegrees(kid.headTilt))

  return `translate(${writePoint(kid.neck)}) rotate(${turn}) scale(${round(kid.scale)})`
}

function drawHood(kid: KidPose, line: number): SceneShape[] {
  const transform = writeHeadPlace(kid)
  const strokeWidth = line / kid.scale

  return [
    { path: HOOD, transform, fill: 'ink', stroke: 'ink', strokeWidth },
    {
      path: HOOD_FOLDS,
      transform,
      stroke: 'page',
      strokeWidth: 0.6,
      opacity: 0.6,
    },
    { path: EYE_HOLE, transform, fill: 'page' },
  ]
}

function drawFace(kid: KidPose, line: number): SceneShape[] {
  const transform = writeHeadPlace(kid)

  return drawNinjaEyes(kid, line / kid.scale).map(function placeOnHood(shape) {
    return { ...shape, transform }
  })
}

interface Eyes {
  look: Point
  eyesOpen: number
}

interface EyesInTheDark extends Eyes {
  middle: Point
  scale: number
  // 0 while the hole in the hood is closed.
  holeOpen: number
}

// Only the hole in the hood, with its middle at one place.
export function drawEyesInTheDark(eyes: EyesInTheDark): SceneShape[] {
  const { middle, scale, holeOpen } = eyes

  if (holeOpen <= 0.04) {
    return []
  }

  const size = `${round(scale)} ${round(scale * holeOpen)}`
  const transform = `translate(${writePoint(middle)}) scale(${size}) translate(0 ${-EYE_LEVEL})`

  return [
    { path: EYE_HOLE, transform, fill: 'page' },
    ...drawNinjaEyes(eyes, 1.4).map(function placeEye(shape) {
      return { ...shape, transform }
    }),
  ]
}

// Drawn from the neck, like the head. In the dark they are all that is seen.
export function drawNinjaEyes(
  { look, eyesOpen }: Eyes,
  strokeWidth: number,
): SceneShape[] {
  return [-5, 5].flatMap(function drawEye(side): SceneShape[] {
    const middle = { x: side + look.x * 2, y: EYE_LEVEL + look.y * 0.8 }

    if (eyesOpen < 0.3) {
      const left = writePoint({ x: middle.x - 2.8, y: middle.y + 0.8 })
      const top = writePoint({ x: middle.x, y: middle.y - 2 })
      const right = writePoint({ x: middle.x + 2.8, y: middle.y + 0.8 })

      return [{ path: `M${left}Q${top} ${right}`, stroke: 'ink', strokeWidth }]
    }

    const glint = { x: middle.x + look.x * 0.9 + 0.5, y: middle.y - 1.1 }
    const high = Math.min(3.3 * eyesOpen, 4)

    return [
      { path: drawOval(middle, 2.7, high), fill: 'ink' },
      { path: drawOval(glint, 1, Math.min(high * 0.4, 1)), fill: 'page' },
    ]
  })
}

function drawScarf(
  { wind, wavePhase, scale }: Ninja,
  kid: KidPose,
  line: number,
): SceneShape[] {
  const side = clamp(wind.x / 8, -1, 1)
  const knot = placeOnHead(kid.neck, kid, { x: 5 * side, y: 0.6 })
  const ribbon = {
    knot,
    wave: 3 * scale,
    width: 4.2 * scale,
    color: SCARF_COLOR,
    lineWidth: line,
  } as const

  return [
    drawRibbon({
      ...ribbon,
      wind: { x: wind.x * 0.75 * scale, y: (wind.y + 6) * scale },
      phase: wavePhase + 1.7,
    }),
    drawRibbon({
      ...ribbon,
      wind: { x: wind.x * scale, y: wind.y * scale },
      phase: wavePhase,
    }),
  ]
}

const EYE_LEVEL = -11.6

const HOOD = [
  'M-7.4 0.4C-9.4 -2 -13.6 -6.4 -13.6 -12.4',
  'C-13.6 -19.6 -8 -24.4 0 -24.4C8 -24.4 13.6 -19.6 13.6 -12.4',
  'C13.6 -6.4 9.4 -2 7.4 0.4C4 2.2 -4 2.2 -7.4 0.4Z',
].join('')
const HOOD_FOLDS =
  'M10 -6Q6 -3 -1 -2.4M8 -2.6Q5 -1 1.6 -0.6M-9.8 -17.4Q-6 -20.4 -1 -20.6'
const EYE_HOLE =
  'M-10.6 -12.2C-10.4 -15.6 -6 -16.6 0 -15.4C6 -16.6 10.4 -15.6 10.6 -12.2C10.4 -8 6 -6.8 0 -7.6C-6 -6.8 -10.4 -8 -10.6 -12.2Z'
const JACKET =
  'M-6.6 1.2Q0 -0.8 6.6 1.2L5 11.4L6.2 17.2Q0 19.4 -6.2 17.2L-5 11.4Z'
const COLLAR = 'M-4 1.6L1.6 11M4 1.6L-0.6 8.4'
const BELT = 'M-4.4 12.4Q0 13.6 4.4 12.4'
