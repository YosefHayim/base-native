import { drawTaperedLimb } from './figure-parts'
import type { Point } from './spread-outlines'
import type { SceneColor, SceneShape } from './theme-scene'

export interface Ribbon {
  knot: Point
  // Where the wind blows it: a longer arrow makes a longer ribbon.
  wind: Point
  wave: number
  // Turns the wave along the ribbon while time goes on.
  phase: number
  width: number
  color: SceneColor
  lineWidth: number
}

const RIBBON_POINTS = 7

// The loose end of a headband or a scarf. The knot stays, the tip waves most.
export function drawRibbon(ribbon: Ribbon): SceneShape {
  const { knot, wind, wave, phase, width, color, lineWidth } = ribbon
  const length = Math.hypot(wind.x, wind.y) || 1
  const across = { x: -wind.y / length, y: wind.x / length }

  const middleLine = [...Array(RIBBON_POINTS).keys()].map(
    function placePoint(order) {
      const share = order / (RIBBON_POINTS - 1)
      const swing = Math.sin(phase - share * 4.6) * wave * share

      return {
        x: knot.x + wind.x * share + across.x * swing,
        y: knot.y + wind.y * share + across.y * swing,
      }
    },
  )

  return {
    path: drawTaperedLimb({
      middleLine,
      startWidth: width * 0.7,
      endWidth: width,
    }),
    fill: color,
    stroke: 'ink',
    strokeWidth: lineWidth,
  }
}
