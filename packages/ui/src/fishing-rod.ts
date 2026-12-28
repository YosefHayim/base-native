import { drawStickerEdge } from './figure-parts'
import {
  drawLine,
  drawOval,
  mix,
  moveAlongAngle,
  round,
  writePoint,
} from './scene-motion'
import type { Point } from './spread-outlines'
import type { SceneShape } from './theme-scene'

// Everything that is needed to draw the rod at one moment.
export interface FishingRod {
  // The front hand holds it here.
  grip: Point
  // Straight up is 0, level to the left is 90, in degrees.
  angle: number
  // How far the weight bends it from the grip to the tip, in degrees.
  bend: number
  length: number
  // How far the reel has turned, in full turns.
  reeled: number
  // How large everything is drawn. 1 on a phone.
  size: number
}

export interface Line {
  tip: Point
  hook: Point
  // How far it hangs to the side. 0 is taut.
  slack: number
}

export const SHORTEST_ROD = 22

const PARTS = 14
const BETWEEN_HANDS = 17
const REEL_FROM_GRIP = 12
const REEL_BELOW_ROD = 6.5
const REEL_RADIUS = 6.5
const KNOB_RADIUS = 1.8
const LINE_WIDTH = 1.5
const ORANGE = '#d4683f'

const TO_RADIANS = Math.PI / 180

// A rod bends more towards its thin end, and never gets longer.
export function bendRod({ grip, angle, bend, length }: FishingRod): Point[] {
  const points = [grip]
  let end = grip

  for (const part of Array(PARTS).keys()) {
    const share = (part + 0.5) / PARTS
    const turned = angle + bend * share ** 1.6

    end = stepAlongRod(end, turned, length / PARTS)
    points.push(end)
  }

  return points
}

function stepAlongRod(from: Point, angle: number, distance: number): Point {
  // Straight down is 0 for a limb, and straight up is 0 for a rod.
  return moveAlongAngle(from, (angle - 180) * TO_RADIANS, distance)
}

export function findRodTip(rod: FishingRod): Point {
  return bendRod(rod).at(-1) ?? rod.grip
}

// The second hand holds the rod further back.
export function findBackGrip({ grip, angle, size }: FishingRod): Point {
  return stepAlongRod(grip, angle + 180, BETWEEN_HANDS * size)
}

// The reel hangs below the rod, in front of both hands.
function findReel({ grip, angle, size }: FishingRod): Point {
  const onRod = stepAlongRod(grip, angle, REEL_FROM_GRIP * size)

  return stepAlongRod(onRod, angle + 90, REEL_BELOW_ROD * size)
}

export function drawRod(rod: FishingRod): SceneShape[] {
  const { size } = rod

  // Pushed together it is hidden in the hands.
  if (rod.length <= SHORTEST_ROD) {
    return []
  }

  const points = bendRod(rod)
  const handleEnd = findBackGrip(rod)
  const thickPart = points.slice(0, Math.ceil(PARTS / 2))
  const reel = findReel(rod)
  const knob = moveAlongAngle(reel, rod.reeled * Math.PI * 2, 3.2 * size)
  const ink = { stroke: 'ink', strokeWidth: LINE_WIDTH * size } as const

  const shapes: SceneShape[] = [
    { path: drawLine(points), ...ink },
    {
      path: drawLine([handleEnd, ...thickPart]),
      ...ink,
      strokeWidth: round(LINE_WIDTH * size * 2.2),
    },
    {
      path: drawOval(reel, REEL_RADIUS * size, REEL_RADIUS * size),
      fill: ORANGE,
      ...ink,
    },
  ]

  return [
    ...drawStickerEdge(shapes, LINE_WIDTH * size),
    ...shapes,
    {
      path: drawOval(knob, KNOB_RADIUS * size, KNOB_RADIUS * size),
      fill: 'page',
    },
  ]
}

export function drawFishingLine(line: Line, size: number): SceneShape[] {
  const { tip, hook, slack } = line
  const bend = {
    x: mix(tip.x, hook.x, 0.5) + slack,
    y: mix(tip.y, hook.y, 0.55),
  }
  const place = `translate(${writePoint(hook)}) scale(${round(size)})`
  const thread: SceneShape = {
    path: `M${writePoint(tip)}Q${writePoint(bend)} ${writePoint(hook)}`,
    stroke: 'ink',
    strokeWidth: round(1.1 * size),
  }

  return [
    ...drawStickerEdge([thread], 0.9 * size),
    thread,
    { path: HOOK, transform: place, stroke: 'page', strokeWidth: 4.4 },
    { path: HOOK, transform: place, stroke: ORANGE, strokeWidth: 2.2 },
  ]
}

const HOOK = 'M0 0V7C0 12 -8 12 -8 6.5L-5.4 8.4'
