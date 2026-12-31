import { keepBetween } from '../device/keep-between'
import {
  type KidPlace,
  type KidStance,
  placeFromPelvis,
  placeKid,
} from './kid-stance'
import { mixPoints, round, writePoint } from './scene-motion'
import { drawPolygon, type Point } from './spread-outlines'
import { drawStickFigure, type StickPose } from './stick-figure'
import { drawHeadband } from './stick-parts'
import type { SceneShape } from './theme-scene/theme-scene'

export interface Samurai extends KidPlace {
  stance: KidStance
  sword: SwordPlace
  // The wind in the two ends of the headband, at scale 1.
  wind: Point
  wavePhase: number
}

interface SwordPlace {
  // In degrees: 0 points the blade to the right, 90 down.
  angle: number
  // 0 is all the way in the sheath, 1 all the way out.
  drawnOut: number
  // 0 follows the sheath, 1 follows the right hand of the stance.
  freedom: number
}

export const BAND_COLOR = '#e5484d'

// The sheath is one line at the left hip, nearly level, so it's never a third leg.
const SHEATH_MOUTH = { x: -1.6, y: -4.6 }
export const SHEATH_ANGLE = 170
const HAND_PULLS = 25
const HAND_TO_GUARD = 3.6

const BLADE_START = 3.2
const BLADE_END = 33

export function drawSamurai(samurai: Samurai): SceneShape[] {
  const kid = poseSamurai(samurai)
  const { body, hands } = drawStickFigure(kid)

  return [
    drawSheath(samurai),
    ...body,
    ...drawHeadband(kid, {
      color: BAND_COLOR,
      wind: samurai.wind,
      phase: samurai.wavePhase,
      knotSide: keepBetween(samurai.wind.x / 6, -1, 1),
    }),
    ...drawSword(samurai),
    ...hands,
  ]
}

export function poseSamurai(samurai: Samurai): StickPose {
  const kid = placeKid(samurai.stance, samurai)

  return { ...kid, rightHand: findSwordHand(samurai) }
}

// While the sword is in the sheath, or on its way, the hand follows the sheath.
export function findSwordHand(samurai: Samurai): Point {
  const { sword, stance } = samurai
  const distance = HAND_TO_GUARD + sword.drawnOut * HAND_PULLS
  const alongSheath = moveAlongDegrees(SHEATH_MOUTH, SHEATH_ANGLE, -distance)
  const hand = mixPoints(alongSheath, stance.rightHand, sword.freedom)

  return placeFromPelvis(samurai, hand)
}

// The blade as it was a moment ago, up to now. It is seen as a pale fan.
export function drawSlashTrail(samurais: readonly Samurai[]): SceneShape {
  const tips = samurais.map(function findTip(samurai) {
    return findOnBlade(samurai, BLADE_END)
  })
  const middles = samurais.map(function findMiddle(samurai) {
    return findOnBlade(samurai, BLADE_END * 0.45)
  })

  return {
    path: drawPolygon([...tips, ...middles.reverse()]),
    fill: 'ink',
    opacity: 0.22,
  }
}

function findOnBlade(samurai: Samurai, distance: number): Point {
  const hand = findSwordHand(samurai)

  return moveAlongDegrees(hand, samurai.sword.angle, distance * samurai.scale)
}

function moveAlongDegrees(
  start: Point,
  degrees: number,
  distance: number,
): Point {
  const angle = (degrees * Math.PI) / 180

  return {
    x: start.x + Math.cos(angle) * distance,
    y: start.y + Math.sin(angle) * distance,
  }
}

function drawSword(samurai: Samurai): SceneShape[] {
  const { scale, sword } = samurai
  const hand = writePoint(findSwordHand(samurai))
  const transform = `translate(${hand}) rotate(${round(sword.angle)}) scale(${round(scale)})`
  const handle: SceneShape[] = [
    { path: GRIP, transform, stroke: 'ink', strokeWidth: 1.7 },
    { path: GUARD, transform, stroke: 'ink', strokeWidth: 1.3 },
  ]

  if (sword.drawnOut < 0.05) {
    return handle
  }

  return [
    { path: BLADE, transform, fill: 'ink', stroke: 'ink', strokeWidth: 0.4 },
    ...handle,
  ]
}

function drawSheath({ pelvis, scale }: Samurai): SceneShape {
  const mouth = writePoint(placeFromPelvis({ pelvis, scale }, SHEATH_MOUTH))

  return {
    path: SHEATH,
    transform: `translate(${mouth}) rotate(${SHEATH_ANGLE}) scale(${round(scale)})`,
    stroke: 'ink',
    strokeWidth: 1.5,
  }
}

const SHEATH = 'M0 0Q15 0.2 30 -3'

// The sword points to the right, with the hand at 0 0.
const GRIP = 'M-6.4 0.5L2.4 0'
const GUARD = `M${BLADE_START} -2V2`
const BLADE = `M${BLADE_START} -0.6Q19 -0.4 ${BLADE_END} -3.4Q20 1 ${BLADE_START} 0.6Z`
