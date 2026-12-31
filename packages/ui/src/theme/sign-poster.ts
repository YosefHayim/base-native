import { drawLine } from './scene-motion'
import { type Box, drawPolygon, type Point } from './spread-outlines'
import type { SceneShape } from './theme-scene/theme-scene'

export type SeeOnSide = (point: Point) => Point

interface PosterOnPost {
  // The whole sign. The poster covers all of it.
  width: number
  height: number
  // The part on this post.
  box: Box
  seeOnPoster: SeeOnSide
}

const SUN = '#d4683f'
const LINE = 1.5

// All sizes below are measured in parts of the sun's radius.
const SUN_CORNERS = 48

const RAYS = [
  { from: { x: 0, y: -1.27 }, to: { x: 0, y: -1.52 } },
  { from: { x: -0.7, y: -1.02 }, to: { x: -0.87, y: -1.21 } },
  { from: { x: 0.7, y: -1.02 }, to: { x: 0.87, y: -1.21 } },
  { from: { x: -1.13, y: -0.54 }, to: { x: -1.37, y: -0.65 } },
  { from: { x: 1.13, y: -0.54 }, to: { x: 1.37, y: -0.65 } },
]

const REFLECTIONS = [
  { below: 0.23, reach: 0.65 },
  { below: 0.46, reach: 0.88 },
  { below: 0.69, reach: 0.5 },
  { below: 0.92, reach: 0.29 },
]

// A sunrise over the sea, as it's seen on one turned post.
export function drawPoster({
  width,
  height,
  box,
  seeOnPoster,
}: PosterOnPost): SceneShape[] {
  const sunRadius = Math.min(width * 0.29, height * 0.3)
  const horizon = height * 0.58
  const timesLarger = Math.max(sunRadius / 104, 1)

  function placeFromSun({ x, y }: Point): Point {
    return seeOnPoster({
      x: width / 2 + x * sunRadius,
      y: horizon + y * sunRadius,
    })
  }

  const sun = [...Array(SUN_CORNERS + 1).keys()].map(function goAround(corner) {
    const angle = Math.PI + (Math.PI * corner) / SUN_CORNERS

    return placeFromSun({ x: Math.cos(angle), y: Math.sin(angle) })
  })

  const right = box.left + box.width
  const paper = [
    seeOnPoster({ x: box.left, y: 0 }),
    seeOnPoster({ x: right, y: 0 }),
    seeOnPoster({ x: right, y: height }),
    seeOnPoster({ x: box.left, y: height }),
  ]

  const horizonLine = drawLine([
    seeOnPoster({ x: box.left, y: horizon }),
    seeOnPoster({ x: right, y: horizon }),
  ])

  const rays = RAYS.map(function drawRay({ from, to }) {
    return drawLine([placeFromSun(from), placeFromSun(to)])
  })

  const reflections = REFLECTIONS.map(function drawOne({ below, reach }) {
    return drawLine([
      placeFromSun({ x: -reach, y: below }),
      placeFromSun({ x: reach, y: below }),
    ])
  })

  return [
    { path: drawPolygon(paper), fill: 'fill' },
    { path: drawPolygon(sun), fill: SUN },
    {
      path: [horizonLine, ...rays, ...reflections].join(''),
      stroke: 'ink',
      strokeWidth: LINE * timesLarger,
    },
  ]
}
