import { keepBetween } from '../device/keep-between'
import { type KidPlace, type KidStance, placeKid } from './kid-stance'
import {
  drawLine,
  drawOval,
  mixPoints,
  moveAlongAngle,
  round,
  writePoint,
} from './scene-motion'
import type { Point } from './spread-outlines'
import {
  drawStickFigure,
  findStickJoints,
  type StickPose,
} from './stick-figure'
import { drawTail } from './stick-parts'
import type { SceneShape } from './theme-scene/theme-scene'

export interface Ninja extends KidPlace {
  stance: KidStance
  // 180 when it runs with its head down along the upper edge.
  rolled: number
  // -1 looks to the left, 1 to the right.
  glance: number
  // The wind in the scarf, at scale 1.
  wind: Point
  wavePhase: number
}

export const SCARF_COLOR = '#7c78f0'

// Only a slit for the eyes, a scarf and a sword on the back show who it is.
export function drawNinja(ninja: Ninja): SceneShape[] {
  const kid = placeKid(ninja.stance, ninja)
  const { body, hands } = drawStickFigure(kid)

  const shapes = [
    ...drawSwordOnBack(kid),
    ...body,
    drawSlit(findNinjaSlit(ninja), 1),
    ...drawScarf(ninja, kid),
    ...hands,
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
    return { ...shape, transform: roll }
  })
}

// Across the back: the handle looks out above the shoulder.
function drawSwordOnBack(kid: StickPose): SceneShape[] {
  const { shoulders } = findStickJoints(kid)
  const { scale, lean } = kid
  const slant = lean + 0.5
  const guard = moveAlongAngle(shoulders, slant, -6.6 * scale)
  const line = { stroke: 'ink', strokeWidth: round(1.4 * scale) } as const

  return [
    {
      path: drawLine([
        moveAlongAngle(shoulders, slant, -12 * scale),
        moveAlongAngle(shoulders, slant, 14 * scale),
      ]),
      ...line,
    },
    {
      path: drawLine([
        moveAlongAngle(guard, slant + Math.PI / 2, -2.2 * scale),
        moveAlongAngle(guard, slant + Math.PI / 2, 2.2 * scale),
      ]),
      ...line,
    },
  ]
}

// A knot at the neck, and one long tail in the wind.
function drawScarf({ wind, wavePhase }: Ninja, kid: StickPose): SceneShape[] {
  const { scale, lean } = kid
  const { neck } = findStickJoints(kid)
  const across = lean + Math.PI / 2
  const left = moveAlongAngle(neck, across, -2 * scale)
  const right = moveAlongAngle(neck, across, 2 * scale)
  const side = keepBetween(wind.x / 8, -1, 1)

  return [
    drawTail({
      knot: mixPoints(left, right, (side + 1) / 2),
      wind,
      phase: wavePhase,
      scale,
      width: 2,
      color: SCARF_COLOR,
    }),
    {
      path: drawLine([left, right]),
      stroke: SCARF_COLOR,
      strokeWidth: round(2.4 * scale),
    },
  ]
}

interface Slit {
  middle: Point
  // Half of its width.
  reach: number
  // -1 looks to the left, 1 to the right.
  glance: number
}

export function findNinjaSlit(ninja: Ninja): Slit {
  const { head, headRadius } = findStickJoints(placeKid(ninja.stance, ninja))

  return {
    middle: { x: head.x, y: head.y - headRadius * 0.12 },
    reach: headRadius * 0.62,
    glance: ninja.glance,
  }
}

// In the dark it is all that is seen of him. The slit moves along with his look.
export function drawSlit(
  { middle, reach, glance }: Slit,
  open: number,
): SceneShape {
  const looksTo = keepBetween(glance, -1, 1) * reach * 0.5
  const place = { x: middle.x + looksTo, y: middle.y }

  return {
    path: drawOval(place, reach, reach * 0.34 * open),
    fill: 'page',
    opacity: Number(open > 0.04),
  }
}
