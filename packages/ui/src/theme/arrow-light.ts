import {
  drawLine,
  drawOval,
  followCurve,
  mix,
  round,
  toDegrees,
  writePoint,
} from './scene-motion'
import { drawPolygon, type Point } from './spread-outlines'
import type { SceneColor, SceneShape } from './theme-scene/theme-scene'

// The light of the theme that the arrow brings.
export interface BroughtLight {
  halo: SceneColor
  glow: SceneColor
  core: SceneColor
}

export interface ArrowPlace {
  tip: Point
  // In radians on the screen: 0 is to the right, more is further down.
  direction: number
  scale: number
}

export interface Curve {
  from: Point
  bend: Point
  to: Point
}

interface Comet {
  curve: Curve
  // Shares of the curve.
  head: number
  tail: number
  // Its width at the end and at the start of its way.
  startWidth: number
  endWidth: number
}

const MOONLIGHT: BroughtLight = {
  halo: '#7f9cff',
  glow: '#4a76ff',
  core: '#e6eeff',
}

const SUNLIGHT: BroughtLight = {
  halo: '#ffb84d',
  glow: '#ff9d1f',
  core: '#fff1c4',
}

export const ARROW_LENGTH = 30

export function pickLight(isGettingDark: boolean): BroughtLight {
  if (isGettingDark) {
    return MOONLIGHT
  }

  return SUNLIGHT
}

// An arrow that points to the right, with its tip on 0 0.
export function drawArrow(
  { tip, direction, scale }: ArrowPlace,
  {
    light,
    glowing,
    isTipInTarget,
  }: { light: BroughtLight; glowing: number; isTipInTarget: boolean },
): SceneShape[] {
  const transform = `translate(${writePoint(tip)}) rotate(${round(toDegrees(direction))}) scale(${round(scale)})`
  const strength = round(glowing)
  let path = `${SHAFT}${FEATHERS}${POINT}`

  if (isTipInTarget) {
    path = `${SHAFT}${FEATHERS}`
  }

  const lines: SceneShape[] = [
    { path, stroke: light.halo, strokeWidth: 5.4, opacity: strength * 0.3 },
    { path, stroke: 'ink', strokeWidth: ARROW_LINE, opacity: 1 - strength },
    { path, stroke: light.glow, strokeWidth: 1.9, opacity: strength },
    { path, stroke: light.core, strokeWidth: 0.7, opacity: strength },
  ]

  return lines.map(function placeOnScreen(shape) {
    return { ...shape, transform }
  })
}

const ARROW_LINE = 1.1
const SHAFT = 'M-28 0H-0.6'
const POINT = 'M-5 -3.2L0 0L-5 3.2'
const FEATHERS = 'M-32 -4L-28 0L-32 4M-27 -4L-23 0L-27 4'

// Light around a disc on 0 0, from the outside to the inside.
export function drawHalo(
  { radius, width }: { radius: number; width: number },
  color: SceneColor,
): SceneShape[] {
  return HALO_RINGS.map(function drawRing({ reach, opacity }) {
    const size = radius + width * reach

    return {
      path: drawOval({ x: 0, y: 0 }, size, size),
      fill: color,
      opacity,
    }
  })
}

const HALO_RINGS = [
  { reach: 1.4, opacity: 0.03 },
  { reach: 1.15, opacity: 0.04 },
  { reach: 0.92, opacity: 0.05 },
  { reach: 0.71, opacity: 0.06 },
  { reach: 0.52, opacity: 0.08 },
  { reach: 0.35, opacity: 0.1 },
  { reach: 0.2, opacity: 0.13 },
  { reach: 0.08, opacity: 0.17 },
]

const COMET_POINTS = 14

// The trail behind a thing that flies along a curve, thin at its end.
export function drawComet(comet: Comet, light: BroughtLight): SceneShape[] {
  const { curve, head, tail, startWidth, endWidth } = comet

  if (head - tail < 0.002) {
    return []
  }

  const places = [...Array(COMET_POINTS).keys()].map(function follow(order) {
    const grown = order / (COMET_POINTS - 1)
    const share = mix(tail, head, grown)

    return {
      middle: followCurve(curve, share),
      ahead: findDirection(curve, share),
      halfWidth: (mix(startWidth, endWidth, share) * grown) / 2,
    }
  })

  function drawLayer(size: number): string {
    const upperSide = places.map(function moveUp({ middle, ahead, halfWidth }) {
      return moveAcross(middle, ahead, halfWidth * size)
    })
    const lowerSide = places.map(function moveDown({
      middle,
      ahead,
      halfWidth,
    }) {
      return moveAcross(middle, ahead, -halfWidth * size)
    })

    return drawPolygon([...upperSide, ...lowerSide.reverse()])
  }

  return [
    { path: drawLayer(1), fill: light.halo, opacity: 0.28 },
    { path: drawLayer(0.58), fill: light.halo, opacity: 0.5 },
    { path: drawLayer(0.28), fill: light.glow },
    { path: drawLayer(0.1), fill: light.core },
  ]
}

function moveAcross(
  { x, y }: Point,
  direction: number,
  distance: number,
): Point {
  return {
    x: x + Math.sin(direction) * distance,
    y: y - Math.cos(direction) * distance,
  }
}

// Where something looks that flies along the curve, in radians on the screen.
export function findDirection(
  { from, bend, to }: Curve,
  share: number,
): number {
  const aheadX = mix(bend.x - from.x, to.x - bend.x, share)
  const aheadY = mix(bend.y - from.y, to.y - bend.y, share)

  return Math.atan2(aheadY, aheadX)
}

// A ball of light with a bright middle.
export function drawLightBall(
  middle: Point,
  radius: number,
  light: BroughtLight,
): SceneShape[] {
  return [
    {
      path: drawOval(middle, radius * 2, radius * 2),
      fill: light.halo,
      opacity: 0.25,
    },
    {
      path: drawOval(middle, radius * 1.45, radius * 1.45),
      fill: light.halo,
      opacity: 0.45,
    },
    { path: drawOval(middle, radius, radius), fill: light.glow },
    { path: drawOval(middle, radius * 0.6, radius * 0.6), fill: light.core },
  ]
}

// Short lines that fly apart where something has hit.
export function drawBurst(
  { middle, radius }: { middle: Point; radius: number },
  share: number,
  light: BroughtLight,
): SceneShape[] {
  if (share <= 0 || share >= 1) {
    return []
  }

  const near = radius * mix(0.5, 1.7, share ** 0.5)
  const far = radius * mix(0.9, 1.95, share ** 0.5)
  const rays = [...Array(BURST_RAYS).keys()].map(function drawRay(order) {
    const angle = ((order + 0.5) / BURST_RAYS) * Math.PI * 2

    return drawLine([
      moveAcross(middle, angle, near),
      moveAcross(middle, angle, far),
    ])
  })

  return [
    {
      path: rays.join(''),
      stroke: light.glow,
      strokeWidth: 2.4,
      opacity: round(1 - share ** 2),
    },
  ]
}

const BURST_RAYS = 9
