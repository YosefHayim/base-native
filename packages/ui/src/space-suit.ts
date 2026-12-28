import {
  drawLine,
  drawOval,
  mix,
  moveAlongAngle,
  round,
  toDegrees,
  writePoint,
} from './scene-motion'
import {
  BONES,
  drawKid,
  findBoneLine,
  type KidPose,
  reachWithArms,
  reachWithLegs,
} from './skeleton-kid'
import type { Point } from './spread-outlines'
import type { SceneShape } from './theme-scene'

const SLEEVE = 7.4
const BODY = 13.5
const HELMET_RADIUS = 17.6
const HELMET_MIDDLE = { x: 0, y: -13 }
const PACK_FROM_NECK = 8
const ORANGE = '#e8743b'
const GOLD = '#f2b035'

// A suit so thin that every bone shows through it.
export function drawAstronaut(kid: KidPose, visorDown: number): SceneShape[] {
  const { body, hands } = drawKid(kid)

  return [
    ...drawBackpack(kid),
    ...drawSuit(kid),
    ...drawHelmetBack(kid),
    ...body,
    ...hands,
    ...drawHelmetFront(kid, visorDown),
  ]
}

// Where the safety line is fastened, and where the jets blow.
export function findBackpack({ neck, lean, scale }: KidPose): Point {
  return moveAlongAngle(neck, lean, PACK_FROM_NECK * scale)
}

// Two small flames below the backpack.
export function drawJets(
  kid: KidPose,
  thrust: number,
  seconds: number,
): SceneShape[] {
  if (thrust < 0.05) {
    return []
  }

  const place = writePoint(findBackpack(kid))
  const turn = round(-toDegrees(kid.lean))
  const transform = `translate(${place}) rotate(${turn}) scale(${round(kid.scale)})`

  return [-11.5, 11.5].flatMap(function drawFlame(x) {
    const flicker = 1 + 0.22 * Math.sin(seconds * 70 + x)
    const tip = 14 + 22 * thrust * flicker
    const innerTip = 14 + 12 * thrust * flicker

    return [
      { path: drawFlameShape(x, 5, tip), transform, fill: GOLD },
      { path: drawFlameShape(x, 2.6, innerTip), transform, fill: ORANGE },
    ] as const
  })
}

function drawFlameShape(x: number, halfWidth: number, tip: number): string {
  const middle = round(mix(14, tip, 0.45))
  const left = round(x - halfWidth)
  const right = round(x + halfWidth)

  return `M${x} 13.4Q${left} ${middle} ${x} ${round(tip)}Q${right} ${middle} ${x} 13.4Z`
}

function drawBackpack(kid: KidPose): SceneShape[] {
  const place = writePoint(findBackpack(kid))
  const turn = round(-toDegrees(kid.lean))
  const strokeWidth = findBoneLine(kid.scale) / kid.scale
  const transform = `translate(${place}) rotate(${turn}) scale(${round(kid.scale)})`

  return [
    {
      path: 'M-14 -7Q-14 -10 -11 -10H11Q14 -10 14 -7V6Q14 9 11 9H-11Q-14 9 -14 6Z',
      transform,
      fill: 'fill',
      stroke: 'ink',
      strokeWidth,
    },
    {
      path: 'M-13 9L-14.4 13.4H-8.6L-10 9ZM13 9L14.4 13.4H8.6L10 9Z',
      transform,
      fill: ORANGE,
      stroke: 'ink',
      strokeWidth,
    },
  ]
}

// All parts first in ink and then a little thinner in the color of the page, so
// they melt into one suit with one outline.
function drawSuit(kid: KidPose): SceneShape[] {
  const { scale, pelvis, neck } = kid
  const arms = reachWithArms(kid)
  const legs = reachWithLegs(kid)
  const outline = findBoneLine(scale) * 2

  const leftToe = findToe(kid.leftFoot, scale)
  const rightToe = findToe(kid.rightFoot, scale)

  const sleeves = [
    [arms.left.start, arms.left.joint, arms.left.end],
    [arms.right.start, arms.right.joint, arms.right.end],
    [legs.left.start, legs.left.joint, legs.left.end, leftToe],
    [legs.right.start, legs.right.joint, legs.right.end, rightToe],
  ].map(function drawSleeve(points) {
    return { path: drawLine(points), width: SLEEVE * scale }
  })
  const chest = moveAlongAngle(neck, kid.lean, 5 * scale)
  const hips = moveAlongAngle(pelvis, kid.lean, -1.5 * scale)
  const parts = [
    ...sleeves,
    { path: drawLine([chest, hips]), width: BODY * scale },
  ]

  return [
    ...parts.map(function drawInInk({ path, width }) {
      return {
        path,
        stroke: 'ink',
        strokeWidth: round(width + outline),
      } as const
    }),
    ...parts.map(function fillPart({ path, width }) {
      return { path, stroke: 'page', strokeWidth: round(width) } as const
    }),
  ]
}

function findToe(foot: KidPose['leftFoot'], scale: number): Point {
  return moveAlongAngle(foot, foot.toeAngle, BONES.foot * scale)
}

function placeOnHeadOf(kid: KidPose): string {
  const turn = round(toDegrees(kid.headTilt))

  return `translate(${writePoint(kid.neck)}) rotate(${turn}) scale(${round(kid.scale)})`
}

function drawHelmetBack(kid: KidPose): SceneShape[] {
  return [
    {
      path: drawOval(HELMET_MIDDLE, HELMET_RADIUS, HELMET_RADIUS),
      transform: placeOnHeadOf(kid),
      fill: 'page',
      stroke: 'ink',
      strokeWidth: findBoneLine(kid.scale) / kid.scale,
    },
  ]
}

function drawHelmetFront(kid: KidPose, visorDown: number): SceneShape[] {
  const transform = placeOnHeadOf(kid)
  const strokeWidth = findBoneLine(kid.scale) / kid.scale

  const glass: SceneShape[] = [
    {
      path: 'M-12.4 -20.6A14.6 14.6 0 0 1 -5 -26.6',
      transform,
      stroke: 'ink',
      strokeWidth,
      opacity: 0.45,
    },
    {
      path: 'M-6.4 4.2Q0 6.4 6.4 4.2',
      transform,
      stroke: ORANGE,
      strokeWidth: 3,
    },
  ]

  if (visorDown < 0.02) {
    return glass
  }

  return [
    { path: drawVisor(visorDown), transform, fill: GOLD, opacity: 0.88 },
    ...glass,
  ]
}

// The golden visor slides down inside the round glass.
function drawVisor(visorDown: number): string {
  const { y: middleY } = HELMET_MIDDLE
  const lowerEdge = mix(middleY - VISOR_RADIUS, middleY + 11, visorDown)
  const fromMiddle = lowerEdge - middleY
  const halfWidth = Math.sqrt(VISOR_RADIUS ** 2 - fromMiddle ** 2)
  const left = writePoint({ x: -halfWidth, y: lowerEdge })
  const right = writePoint({ x: halfWidth, y: lowerEdge })
  const isMoreThanHalf = Number(fromMiddle > 0)

  return `M${left}A${VISOR_RADIUS} ${VISOR_RADIUS} 0 ${isMoreThanHalf} 1 ${right}Z`
}

const VISOR_RADIUS = 15.6
