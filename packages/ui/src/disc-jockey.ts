import { type KidPlace, type KidStance, placeKid } from './kid-stance'
import { LABEL_COLOR } from './record-deck'
import {
  drawOval,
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
} from './skeleton-kid'
import type { Point } from './spread-outlines'
import type { SceneShape } from './theme-scene'

// A hand of the kid that has work to do somewhere on the screen.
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

export function poseDiscJockey(disc: DiscJockey): KidPose {
  const { stance, rightHand, isListening } = disc
  const kid = placeKid(stance, disc)
  const headphone = placeOnHead(kid.neck, kid, { x: -16.5, y: -8.6 })

  return {
    ...kid,
    rightHand: mixPoints(kid.rightHand, rightHand.place, rightHand.share),
    leftHand: mixPoints(kid.leftHand, headphone, isListening),
  }
}

export function drawDiscJockey(discJockey: DiscJockey): SceneShape[] {
  const kid = poseDiscJockey(discJockey)
  const { body, hands } = drawKid(kid)

  return [...body, ...drawHeadphones(kid), ...hands]
}

function drawHeadphones(kid: KidPose): SceneShape[] {
  const turn = round(toDegrees(kid.headTilt))
  const transform = `translate(${writePoint(kid.neck)}) rotate(${turn}) scale(${round(kid.scale)})`

  return drawHeadphoneParts(findBoneLine(kid.scale) / kid.scale).map(
    function placeOnSkull(shape) {
      return { ...shape, transform }
    },
  )
}

// Drawn around a head that stands on 0 0, like the skull of the kid.
export function drawHeadphoneParts(line: number): SceneShape[] {
  const cups = [-13.6, 13.6]
    .map(function drawCup(x) {
      return drawOval({ x, y: -11 }, 3.4, 5.4)
    })
    .join('')
  const rings = [-13.2, 13.2]
    .map(function drawRing(x) {
      return drawOval({ x, y: -11 }, 1.2, 3)
    })
    .join('')

  return [
    { path: BAND, stroke: 'page', strokeWidth: 3.2 + line * 4 },
    { path: cups, fill: 'page', stroke: 'page', strokeWidth: line * 3 },
    { path: BAND, stroke: 'ink', strokeWidth: 3.2 },
    { path: BAND, stroke: LABEL_COLOR, strokeWidth: 3.2 - line * 2 },
    { path: cups, fill: LABEL_COLOR, stroke: 'ink', strokeWidth: line },
    { path: rings, fill: 'ink' },
  ]
}

const BAND = 'M-13.4 -14C-13.4 -29.6 13.4 -29.6 13.4 -14'
