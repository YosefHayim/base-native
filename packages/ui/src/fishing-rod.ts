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
  // How far the crank has turned, in full turns.
  cranked: number
  // How large everything is drawn. 1 on a phone.
  size: number
}

export interface Line {
  tip: Point
  hook: Point
  // How far it hangs to the side. 0 is taut.
  slack: number
}

const PARTS = 14
const HANDLE = 13
const REEL_FROM_GRIP = 8
const REEL_RADIUS = 5
const CRANK = 6.5
const LINE_WIDTH = 1.5
const HOOK_COLOR = '#d4683f'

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

// The second hand turns the crank of the reel.
export function findCrank(rod: FishingRod): Point {
  const reel = findReel(rod)

  return moveAlongAngle(reel, rod.cranked * Math.PI * 2, CRANK * rod.size)
}

function findReel(rod: FishingRod): Point {
  return stepAlongRod(rod.grip, rod.angle + 180, REEL_FROM_GRIP * rod.size)
}

export function drawRod(rod: FishingRod): SceneShape[] {
  const { grip, angle, size } = rod

  if (rod.length < 4) {
    return []
  }

  const points = bendRod(rod)
  const handleEnd = stepAlongRod(grip, angle + 180, HANDLE * size)
  const thickPart = points.slice(0, Math.ceil(PARTS / 2))
  const reel = findReel(rod)
  const crank = findCrank(rod)
  const ink = { stroke: 'ink', strokeWidth: LINE_WIDTH * size } as const

  const shapes: SceneShape[] = [
    { path: drawLine(points), ...ink },
    {
      path: drawLine([handleEnd, ...thickPart]),
      ...ink,
      strokeWidth: round(LINE_WIDTH * size * 1.9),
    },
    {
      path: drawOval(reel, REEL_RADIUS * size, REEL_RADIUS * size),
      fill: 'page',
      ...ink,
    },
    { path: drawLine([reel, crank]), ...ink },
  ]

  return [...drawStickerEdge(shapes, LINE_WIDTH * size), ...shapes]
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
    { path: HOOK, transform: place, stroke: HOOK_COLOR, strokeWidth: 2.2 },
  ]
}

const HOOK = 'M0 0V7C0 12 -8 12 -8 6.5L-5.4 8.4'
