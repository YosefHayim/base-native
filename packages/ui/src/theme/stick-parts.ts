import { drawLine, moveAlongAngle, round } from './scene-motion'
import type { Point } from './spread-outlines'
import { findStickJoints, type StickPose } from './stick-figure'
import type { SceneColor, SceneShape } from './theme-scene/theme-scene'

interface Tail {
  knot: Point
  // Where the wind blows it, at scale 1: a longer arrow makes a longer tail.
  wind: Point
  // Turns the wave along the tail while time goes on.
  phase: number
  scale: number
  width: number
  color: SceneColor
}

interface Headband {
  color: SceneColor
  wind: Point
  phase: number
  // -1 ties the knot at the left of the head, 1 at the right.
  knotSide: number
}

const TAIL_POINTS = 14
const WAVE_HEIGHT = 0.13

// The loose end of a headband or a scarf. The knot stays, the tip waves most.
export function drawTail(tail: Tail): SceneShape {
  const { knot, wind, phase, scale, width, color } = tail
  const across = { x: -wind.y * WAVE_HEIGHT, y: wind.x * WAVE_HEIGHT }

  const points = [...Array(TAIL_POINTS).keys()].map(function placePoint(order) {
    const share = order / (TAIL_POINTS - 1)
    const swing = Math.sin(phase - share * 4.6) * share

    return {
      x: knot.x + (wind.x * share + across.x * swing) * scale,
      y: knot.y + (wind.y * share + across.y * swing) * scale,
    }
  })

  return {
    path: drawLine(points),
    stroke: color,
    strokeWidth: round(width * scale),
  }
}

// A band around the head with two loose ends.
export function drawHeadband(kid: StickPose, headband: Headband): SceneShape[] {
  const { color, wind, phase, knotSide } = headband
  const { scale, headTilt } = kid
  const { head, headRadius } = findStickJoints(kid)
  const across = Math.PI / 2 - headTilt
  const reach = headRadius * 0.94
  const middle = moveAlongAngle(head, -headTilt, -1.2 * scale)
  const left = moveAlongAngle(middle, across, -reach)
  const right = moveAlongAngle(middle, across, reach)
  const knot = moveAlongAngle(middle, across, knotSide * reach)
  const loose = { knot, phase, scale, color, width: 1.3 }

  return [
    drawTail({ ...loose, wind }),
    drawTail({
      ...loose,
      wind: { x: wind.x * 0.8, y: wind.y + 3.6 },
      phase: phase + 1.4,
    }),
    {
      path: drawLine([left, right]),
      stroke: color,
      strokeWidth: round(1.4 * scale),
    },
  ]
}
