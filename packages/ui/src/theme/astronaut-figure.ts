import { drawOval, moveAlongAngle, round, writePoint } from './scene-motion'
import type { Point } from './spread-outlines'
import {
  drawStickFigure,
  findStickJoints,
  type StickPose,
} from './stick-figure'
import type { SceneShape } from './theme-scene/theme-scene'

const HELMET_ABOVE_HEAD = 1.4
const HELMET_RADIUS = 6.8
const HELMET_LINE = 1.4
const GLASS_COLOR = '#e8743b'

interface Helmet {
  middle: Point
  radius: number
}

export function findHelmet(kid: StickPose): Helmet {
  const { scale, headTilt } = kid
  const { head } = findStickJoints(kid)

  return {
    middle: moveAlongAngle(head, -headTilt, -HELMET_ABOVE_HEAD * scale),
    radius: HELMET_RADIUS * scale,
  }
}

// A round helmet is all he wears. In bright light its glass gets dark.
export function drawAstronaut(kid: StickPose, glassDark: number): SceneShape[] {
  const { body, hands } = drawStickFigure(kid)
  const { middle, radius } = findHelmet(kid)
  const strokeWidth = round(HELMET_LINE * kid.scale)
  const helmet = drawOval(middle, radius, radius)

  const shineStart = moveAlongAngle(middle, -2, radius * 0.66)
  const shineEnd = moveAlongAngle(middle, -2.9, radius * 0.66)
  const shineSize = `${round(radius * 0.66)} ${round(radius * 0.66)}`
  const shine = `M${writePoint(shineStart)}A${shineSize} 0 0 1 ${writePoint(shineEnd)}`

  return [
    { path: helmet, fill: 'page' },
    { path: helmet, fill: GLASS_COLOR, opacity: round(0.75 * glassDark) },
    ...body,
    { path: shine, stroke: 'ink', strokeWidth: strokeWidth * 0.7 },
    { path: helmet, stroke: 'ink', strokeWidth },
    ...hands,
  ]
}
