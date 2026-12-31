import { describeCloseScale, type RangeScale } from '../chart/range'
import { type PlotSize, readAmountX, readAmountY } from '../chart/scale'

export interface ScatterPoint {
  name?: string
  x: number
  y: number
  // The third amount of a bubble. Its area shows it.
  size?: number
}

export interface ScatterGroup {
  name: string
  points: readonly ScatterPoint[]
  // Instead of a color of the design.
  color?: string | undefined
}

export type MarkShape = 'circle' | 'diamond' | 'triangle' | 'square'

export interface MarkForm {
  shape: MarkShape
  isHollow: boolean
}

export interface PlacedPoint {
  point: ScatterPoint
  groupIndex: number
  x: number
  y: number
  radius: number
}

export interface ScatterScales {
  across: RangeScale
  up: RangeScale
}

interface PointsRequest {
  groups: readonly ScatterGroup[]
  scales: ScatterScales
  plotWidth: number
  plotHeight: number
}

interface AmountEnds {
  lowest: number
  highest: number
}

interface TouchPlace {
  x: number
  y: number
}

interface TrendLine {
  slope: number
  start: number
}

interface TrendSpan {
  trend: TrendLine
  scales: ScatterScales
}

export const PLAIN_RADIUS = 5
const SMALLEST_BUBBLE = 5
const LARGEST_BUBBLE = 22
const BUBBLE_ROOM = 0.12
// The same room at the edges as the lines of chart/axis have.
export const SCATTER_PAD = 8
const FARTHEST_TOUCH = 56

const MARK_SHAPES: readonly MarkShape[] = [
  'circle',
  'diamond',
  'triangle',
  'square',
]

// Eight groups never look alike, also without seeing any color.
export function readMarkForm(groupIndex: number): MarkForm {
  const shape = MARK_SHAPES[groupIndex % MARK_SHAPES.length] ?? 'circle'
  const round = Math.floor(groupIndex / MARK_SHAPES.length)

  return { shape, isHollow: round % 2 == 1 }
}

// Every shape covers about the same area, so none looks heavier than another.
export function writeMarkPath(shape: MarkShape, radius: number): string {
  switch (shape) {
    case 'circle':
      return `M ${-radius} 0 A ${radius} ${radius} 0 1 1 ${radius} 0 A ${radius} ${radius} 0 1 1 ${-radius} 0 Z`

    case 'diamond': {
      const reach = roundPlace(radius * 1.25)

      return `M 0 ${-reach} L ${reach} 0 L 0 ${reach} L ${-reach} 0 Z`
    }

    case 'triangle': {
      const top = roundPlace(radius * 1.35)
      const side = roundPlace(radius * 1.25)
      const foot = roundPlace(radius * 0.85)

      return `M 0 ${-top} L ${side} ${foot} L ${-side} ${foot} Z`
    }

    case 'square': {
      const half = roundPlace(radius * 0.89)

      return `M ${-half} ${-half} L ${half} ${-half} L ${half} ${half} L ${-half} ${half} Z`
    }
  }
}

function roundPlace(place: number): number {
  return Math.round(place * 100) / 100
}

export function describeScatterScales(
  groups: readonly ScatterGroup[],
): ScatterScales {
  const across = { lowest: Infinity, highest: -Infinity }
  const up = { lowest: Infinity, highest: -Infinity }
  let hasBubbles = false

  for (const { points } of groups) {
    for (const { x, y, size } of points) {
      if (size != null) {
        hasBubbles = true
      }

      across.lowest = Math.min(across.lowest, x)
      across.highest = Math.max(across.highest, x)
      up.lowest = Math.min(up.lowest, y)
      up.highest = Math.max(up.highest, y)
    }
  }

  // Places are compared here, not lengths, so the scales need not start at zero.
  if (hasBubbles) {
    return {
      across: describeCloseScale(addBubbleRoom(across)),
      up: describeCloseScale(addBubbleRoom(up)),
    }
  }

  return { across: describeCloseScale(across), up: describeCloseScale(up) }
}

// A point without one of its two numbers has no place in the plot.
export function keepPlacedPoints(
  groups: readonly ScatterGroup[],
): ScatterGroup[] {
  return groups.map(function keepKnownPoints(group) {
    const knownPoints = group.points.filter(function hasPlace({ x, y }) {
      return Number.isFinite(x) && Number.isFinite(y)
    })

    return { ...group, points: knownPoints }
  })
}

// A large bubble at the edge must not reach the numbers beside the plot.
function addBubbleRoom({ lowest, highest }: AmountEnds): AmountEnds {
  const room = (highest - lowest) * BUBBLE_ROOM

  return { lowest: lowest - room, highest: highest + room }
}

export function describePlotSide(
  scale: RangeScale,
  { width, height }: Pick<PlotSize, 'width' | 'height'>,
): PlotSize {
  return {
    width,
    height,
    pad: SCATTER_PAD,
    floor: scale.floor,
    peak: scale.peak,
  }
}

function readLargestSize(groups: readonly ScatterGroup[]): number {
  let largest = 0

  for (const { points } of groups) {
    for (const { size = 0 } of points) {
      if (Number.isFinite(size)) {
        largest = Math.max(largest, size)
      }
    }
  }

  return largest
}

// The area grows with the amount, so twice as much looks twice as much.
export function readBubbleRadius(size: number | undefined, largest: number) {
  if (size == null || Number.isFinite(size) == false || largest == 0) {
    return PLAIN_RADIUS
  }

  const radius = Math.sqrt(Math.max(0, size) / largest) * LARGEST_BUBBLE

  return Math.max(SMALLEST_BUBBLE, radius)
}

// Large bubbles come first, so a small one lies on top and can be touched.
export function placeScatterPoints({
  groups,
  scales,
  plotWidth,
  plotHeight,
}: PointsRequest): PlacedPoint[] {
  const largestSize = readLargestSize(groups)
  const box = { width: plotWidth, height: plotHeight }
  const acrossSize = describePlotSide(scales.across, box)
  const upSize = describePlotSide(scales.up, box)

  const placedPoints = groups.flatMap(function placeGroup(group, groupIndex) {
    return group.points.map(function placePoint(point) {
      return {
        point,
        groupIndex,
        x: readAmountX(point.x, acrossSize),
        y: readAmountY(point.y, upSize),
        radius: readBubbleRadius(point.size, largestSize),
      }
    })
  })

  return placedPoints.sort(function compareRadius(first, second) {
    return second.radius - first.radius
  })
}

// Measured from the edge of a mark, so a large bubble is as easy to hit as it
// looks. Inside two bubbles the smaller one wins.
export function findNearestMark(
  marks: readonly PlacedPoint[],
  touch: TouchPlace,
): PlacedPoint | null {
  let nearestMark: PlacedPoint | null = null
  let shortestDistance = FARTHEST_TOUCH

  for (const mark of marks) {
    const fromCenter = Math.hypot(mark.x - touch.x, mark.y - touch.y)
    const fromEdge = Math.max(0, fromCenter - mark.radius)

    // The tiny part of the center decides between two marks under the finger.
    const distance = fromEdge + fromCenter / 1000

    if (distance < shortestDistance) {
      shortestDistance = distance
      nearestMark = mark
    }
  }

  return nearestMark
}

// The order for the arrow keys: from the lowest to the highest place across.
export function sortForReading(marks: readonly PlacedPoint[]): PlacedPoint[] {
  return [...marks].sort(function comparePlace(first, second) {
    return first.point.x - second.point.x || first.point.y - second.point.y
  })
}

// The straight line with the smallest squared distance to all points.
export function findTrend(points: readonly ScatterPoint[]): TrendLine | null {
  if (points.length < 2) {
    return null
  }

  let sumOfX = 0
  let sumOfY = 0

  for (const { x, y } of points) {
    sumOfX += x
    sumOfY += y
  }

  const middleX = sumOfX / points.length
  const middleY = sumOfY / points.length
  let together = 0
  let spread = 0

  for (const { x, y } of points) {
    together += (x - middleX) * (y - middleY)
    spread += (x - middleX) * (x - middleX)
  }

  // Points above each other have no line from left to right.
  if (spread == 0) {
    return null
  }

  const slope = together / spread

  return { slope, start: middleY - slope * middleX }
}

// Where the trend enters and leaves the plot. It never runs outside.
export function cutTrend({ trend, scales }: TrendSpan) {
  const { across, up } = scales
  const places = [across.floor, across.peak]

  if (trend.slope != 0) {
    places.push((up.floor - trend.start) / trend.slope)
    places.push((up.peak - trend.start) / trend.slope)
  }

  const insidePlaces = places.filter(function isInside(x) {
    const y = trend.start + trend.slope * x
    const tolerance = (up.peak - up.floor) / 1e6

    return (
      x >= across.floor &&
      x <= across.peak &&
      y >= up.floor - tolerance &&
      y <= up.peak + tolerance
    )
  })

  if (insidePlaces.length < 2) {
    return null
  }

  const startX = Math.min(...insidePlaces)
  const endX = Math.max(...insidePlaces)

  return {
    start: { x: startX, y: trend.start + trend.slope * startX },
    end: { x: endX, y: trend.start + trend.slope * endX },
  }
}
