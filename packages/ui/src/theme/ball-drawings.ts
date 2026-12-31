import {
  type Ball,
  type BallMoment,
  HALF_THICKNESS,
  listPlateEdge,
  type Plate,
  placeOnPlate,
  showPlatePoint,
} from './ball-plate'
import { drawOval, round } from './scene-motion'
import { drawPolygon, type Point } from './spread-outlines'
import type { SceneColor, SceneShape } from './theme-scene/theme-scene'

// The side of the plate: everything between its two faces that the front one
// leaves free.
export function drawPlateRim(plate: Plate, moment: BallMoment): SceneShape[] {
  const edge = listPlateEdge(plate.corner, moment)

  function showFace(depth: number) {
    return edge.map(function showOne(point) {
      return showPlatePoint({ ...point, depth }, plate, moment)
    })
  }

  const oldFace = showFace(HALF_THICKNESS)
  const newFace = showFace(-HALF_THICKNESS)
  const outline = wrapPoints([...oldFace, ...newFace])
  let seenFace = oldFace.toReversed()

  // From behind, the points of the old face run the other way round.
  if (measureArea(oldFace) < 0) {
    seenFace = newFace
  }

  let color: SceneColor = '#4a4a52'

  if (moment.isGettingDark) {
    color = '#c8c8cd'
  }

  // The two run in opposite directions, so the inner one is a hole.
  return [{ path: drawPolygon(outline) + drawPolygon(seenFace), fill: color }]
}

// More than zero for points that run clockwise.
function measureArea(points: readonly Point[]): number {
  let area = 0
  let previous = points.at(-1) ?? { x: 0, y: 0 }

  for (const point of points) {
    area += previous.x * point.y - point.x * previous.y
    previous = point
  }

  return area / 2
}

// The shortest band around all points, clockwise.
function wrapPoints(points: readonly Point[]): Point[] {
  const fromLeft = [...points].sort(function compare(first, second) {
    return first.x - second.x || first.y - second.y
  })

  const upperBand = wrapOneSide(fromLeft)
  const lowerBand = wrapOneSide(fromLeft.toReversed())

  return [...upperBand.slice(0, -1), ...lowerBand.slice(0, -1)]
}

function wrapOneSide(points: readonly Point[]): Point[] {
  const band: Point[] = []

  for (const point of points) {
    while (isLastPointInside(band, point)) {
      band.pop()
    }

    band.push(point)
  }

  return band
}

// The last point lies inside the band once the next one is added.
function isLastPointInside(band: readonly Point[], next: Point): boolean {
  const last = band.at(-1)
  const beforeLast = band.at(-2)

  if (last == null || beforeLast == null) {
    return false
  }

  const turn =
    (last.x - beforeLast.x) * (next.y - beforeLast.y) -
    (last.y - beforeLast.y) * (next.x - beforeLast.x)

  return turn <= 0
}

// Soft discs on the plate itself, so the shadow tips with it.
export function drawBallShadow(
  { page, spot, radius, lifted }: Ball,
  plate: Plate,
  moment: BallMoment,
): SceneShape[] {
  const isDark = moment.isGettingDark == (page == 'new')
  let strength = 0.05 * lifted

  if (isDark) {
    strength = 0.11 * lifted
  }

  if (strength < 0.004) {
    return []
  }

  const middle = { x: spot.x + radius * 0.4, y: spot.y + radius * 0.7 }

  return SHADOW_SIZES.map(function drawDisc(size) {
    const edge = SHADOW_CORNERS.map(function placeCorner(corner) {
      const angle = (corner / SHADOW_CORNERS.length) * Math.PI * 2
      const onPage = {
        x: middle.x + Math.cos(angle) * radius * size,
        y: middle.y + Math.sin(angle) * radius * size,
      }
      const onPlate = placeOnPlate(page, onPage, 0, moment)

      return showPlatePoint(onPlate, plate, moment)
    })

    return {
      path: drawPolygon(edge),
      fill: '#000000',
      opacity: round(strength),
    }
  })
}

const SHADOW_SIZES = [1.55, 1.42, 1.29, 1.16, 1.03, 0.9, 0.77, 0.64]
const SHADOW_CORNERS = [...Array(24).keys()]

// A drawing has no round gradients, so the light on the steel is a pile of thin
// white discs. Each one is smaller, and closer to the lamp.
export function drawSteelBall({ x, y }: Point, radius: number): SceneShape[] {
  if (radius < 0.3) {
    return []
  }

  const light = LIGHT_DISCS.map(function drawDisc(disc): SceneShape {
    const size = 1 - (disc + 1) / (LIGHT_DISCS.length + 1)
    const towardsLight = (1 - size) * radius
    const middle = {
      x: x - towardsLight * 0.52,
      y: y - towardsLight * 0.62,
    }

    return {
      path: drawOval(middle, radius * size, radius * size),
      fill: '#ffffff',
      opacity: 0.085,
    }
  })

  const glint = { x: x - radius * 0.4, y: y - radius * 0.47 }

  return [
    { path: drawOval({ x, y }, radius, radius), fill: '#45464d' },
    ...light,
    {
      path: drawOval(glint, radius * 0.15, radius * 0.15),
      fill: '#ffffff',
      opacity: 0.9,
    },
  ]
}

const LIGHT_DISCS = [...Array(18).keys()]
