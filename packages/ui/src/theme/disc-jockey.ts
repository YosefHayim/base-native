import { type KidPlace, type KidStance, placeKid } from './kid-stance'
import { LABEL_COLOR } from './record-deck'
import {
  drawOval,
  mixPoints,
  moveAlongAngle,
  round,
  toDegrees,
  writePoint,
} from './scene-motion'
import type { Point } from './spread-outlines'
import {
  drawStickFigure,
  findStickJoints,
  type StickPose,
} from './stick-figure'
import type { SceneShape } from './theme-scene/theme-scene'

// A hand that has work to do somewhere on the screen.
interface HandAtWork {
  place: Point
  // 0 is the hand of the stance, 1 the place of the work.
  share: number
}

export interface DiscJockey extends KidPlace {
  stance: KidStance
  rightHand: HandAtWork
  // Holds one side of the headphones, from 0 to 1.
  isListening: number
}

const CUP_ACROSS = 4.6

export function poseDiscJockey(disc: DiscJockey): StickPose {
  const { stance, rightHand, isListening, scale } = disc
  const kid = placeKid(stance, disc)
  const { head } = findStickJoints(kid)
  const towardsCup = -Math.PI / 2 - kid.headTilt
  const cup = moveAlongAngle(head, towardsCup, (CUP_ACROSS + 1.8) * scale)

  return {
    ...kid,
    rightHand: mixPoints(kid.rightHand, rightHand.place, rightHand.share),
    leftHand: mixPoints(kid.leftHand, cup, isListening),
  }
}

export function drawDiscJockey(discJockey: DiscJockey): SceneShape[] {
  const kid = poseDiscJockey(discJockey)
  const { body, hands } = drawStickFigure(kid)
  const { head } = findStickJoints(kid)
  const turn = round(toDegrees(kid.headTilt))
  const transform = `translate(${writePoint(head)}) rotate(${turn}) scale(${round(kid.scale)})`

  const headphones = HEADPHONES.map(function placeOnHead(shape) {
    return { ...shape, transform }
  })

  return [...body, ...headphones, ...hands]
}

const CUPS = [-CUP_ACROSS, CUP_ACROSS]
  .map(function drawCup(x) {
    return drawOval({ x, y: 0.3 }, 1.7, 2.8)
  })
  .join('')

// Drawn around the middle of a head at scale 1.
export const HEADPHONES: SceneShape[] = [
  {
    path: 'M-4.7 -0.6C-4.7 -7.4 4.7 -7.4 4.7 -0.6',
    stroke: LABEL_COLOR,
    strokeWidth: 1.5,
  },
  { path: CUPS, fill: LABEL_COLOR },
]
