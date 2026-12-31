import { keepBetween } from '../device/keep-between'
import { mixNumbers } from '../hooks/use-glide'
import { type ChartPoint, hasKnownHeight, splitAtGaps } from './chart-curve'
import type { ChartMoment } from './chart-moment'
import {
  type ChartAxis,
  type PlotSize,
  readAmountX,
  readAmountY,
  readSlotCenter,
  type SeriesAmounts,
} from './chart-scale'
import { readStackStart } from './chart-stack'

interface PointsRequest {
  amounts: readonly number[]
  size: PlotSize
  // A small line uses the whole width, the others stand above their label.
  fromEdgeToEdge: boolean
}

export interface ChartDot extends ChartPoint {
  name: string
  seriesIndex: number
  growth: number
}

interface DotsRequest {
  moment: ChartMoment
  size: PlotSize
  fromEdgeToEdge: boolean
}

interface BarPlace {
  // Along the labels.
  start: number
  thickness: number
  // Along the amounts.
  fromAmount: number
  toAmount: number
}

interface BarBox {
  x: number
  y: number
  width: number
  height: number
}

export interface DrawnBar extends BarBox {
  name: string
  seriesIndex: number
}

interface BarsRequest {
  moment: ChartMoment
  axis: ChartAxis
  size: PlotSize
  gap: number
}

interface GrowingSlot {
  reach: number
  slot: number
  slotCount: number
}

interface BesideLine {
  line: number
  length: number
  room: number
}

const THINNEST_BAR = 2
const LINE_DISTANCE = 8
// The last bar starts when the first one is this far.
const BAR_DELAY = 0.7
// A dot grows while the line passes this share of the plot.
const DOT_PASSAGE = 0.12

export function placePoints({
  amounts,
  size,
  fromEdgeToEdge,
}: PointsRequest): ChartPoint[] {
  return amounts.map(function placePoint(amount, slot) {
    const y = readAmountY(amount, size)

    if (fromEdgeToEdge && amounts.length > 1) {
      const innerWidth = size.width - size.pad - size.pad
      const x = size.pad + (slot / (amounts.length - 1)) * innerWidth

      return { x, y }
    }

    const x = readSlotCenter({
      slot,
      slotCount: amounts.length,
      room: size.width,
    })

    return { x, y }
  })
}

export function writeLinePath(points: readonly ChartPoint[]): string {
  const [firstPoint] = points

  if (firstPoint == null) {
    return ''
  }

  const lines = points.map(function writeLineTo(point) {
    return `L ${point.x} ${point.y}`
  })

  return `M ${firstPoint.x} ${firstPoint.y} ${lines.join(' ')}`
}

export function closeAreaPath(
  linePath: string,
  points: readonly ChartPoint[],
  zeroLine: number,
): string {
  const firstPoint = points.at(0)
  const lastPoint = points.at(-1)

  if (firstPoint == null || lastPoint == null) {
    return ''
  }

  return `${linePath} L ${lastPoint.x} ${zeroLine} L ${firstPoint.x} ${zeroLine} Z`
}

export function writeStepsPath(
  amounts: readonly number[],
  size: PlotSize,
): string {
  const slotWidth = size.width / amounts.length

  const corners = amounts.flatMap(function placeStep(amount, slot) {
    const y = readAmountY(amount, size)

    return [
      { x: slotWidth * slot, y },
      { x: slotWidth * (slot + 1), y },
    ]
  })

  return splitAtGaps(corners).map(writeLinePath).join(' ')
}

export function placeDots({
  moment,
  size,
  fromEdgeToEdge,
}: DotsRequest): ChartDot[] {
  return moment.amounts.flatMap(function placeSeriesDots(amounts, seriesIndex) {
    const points = placePoints({ amounts, size, fromEdgeToEdge })

    const dots = points.map(function placeDot(point, slot) {
      return {
        ...point,
        name: `${seriesIndex}-${slot}`,
        seriesIndex,
        growth: readDotGrowth(moment.parts.dots.reach, point.x / size.width),
      }
    })

    return dots.filter(hasKnownHeight)
  })
}

// A dot grows once the line has reached it.
export function readDotGrowth(reach: number, place: number): number {
  if (reach == 1) {
    return 1
  }

  const passage = Math.min(DOT_PASSAGE, 1 - place)

  return keepShare((reach - place) / passage)
}

// Every bar grows by itself, a little after the one before it.
export function readBarGrowth({ reach, slot, slotCount }: GrowingSlot): number {
  const lastSlot = Math.max(1, slotCount - 1)
  const delay = (slot / lastSlot) * BAR_DELAY
  const growth = keepShare(reach * (1 + BAR_DELAY) - delay)
  const missing = 1 - growth

  return 1 - missing * missing
}

function keepShare(share: number): number {
  return keepBetween(share, 0, 1)
}

export function placeBars({
  moment,
  axis,
  size,
  gap,
}: BarsRequest): DrawnBar[] {
  const { amounts, stacking } = moment
  const slotCount = readSlotCount(amounts)
  const seriesCount = amounts.length
  const slotRoom = readRoom(axis, size) / slotCount
  const gapsInGroup = gap * (seriesCount - 1)
  const roomForBars = slotRoom - gap * 2 - gapsInGroup
  const besideThickness = Math.max(THINNEST_BAR, roomForBars / seriesCount)
  const groupThickness = besideThickness * seriesCount + gapsInGroup

  const thickness = mixNumbers({
    from: besideThickness,
    to: groupThickness,
    share: stacking,
  })

  return amounts.flatMap(function placeSeriesBars(seriesAmounts, seriesIndex) {
    const besidePlace = seriesIndex * (besideThickness + gap)
    const seriesBelow = amounts.slice(0, seriesIndex)

    const bars = seriesAmounts.map(function placeOneBar(amount, slot) {
      const groupStart = slotRoom * slot + (slotRoom - groupThickness) / 2
      const amountBelow = readStackStart(seriesBelow, slot, amount) * stacking
      const growth = readBarGrowth({
        reach: moment.parts.bars.reach,
        slot,
        slotCount,
      })

      const box = drawBarBox(
        {
          start: groupStart + besidePlace * (1 - stacking),
          thickness,
          fromAmount: amountBelow * growth,
          toAmount: (amountBelow + amount) * growth,
        },
        axis,
        size,
      )

      return { ...box, name: `${seriesIndex}-${slot}`, seriesIndex }
    })

    return bars.filter(function hasKnownAmount(_bar, slot) {
      return Number.isFinite(seriesAmounts[slot])
    })
  })
}

function readSlotCount(amounts: SeriesAmounts): number {
  const [firstAmounts = []] = amounts

  return firstAmounts.length
}

export function readRoom(axis: ChartAxis, size: PlotSize): number {
  if (axis == 'horizontal') {
    return size.height
  }

  return size.width
}

function drawBarBox(bar: BarPlace, axis: ChartAxis, size: PlotSize): BarBox {
  if (axis == 'horizontal') {
    const from = readAmountX(bar.fromAmount, size)
    const to = readAmountX(bar.toAmount, size)

    return {
      x: Math.min(from, to),
      y: bar.start,
      width: Math.abs(to - from),
      height: bar.thickness,
    }
  }

  const from = readAmountY(bar.fromAmount, size)
  const to = readAmountY(bar.toAmount, size)

  return {
    x: bar.start,
    y: Math.min(from, to),
    width: bar.thickness,
    height: Math.abs(to - from),
  }
}

// The label of a reading stands after its line, or before it near the end.
export function placeBesideLine({ line, length, room }: BesideLine): number {
  const after = line + LINE_DISTANCE

  if (after + length <= room) {
    return after
  }

  return Math.max(0, line - LINE_DISTANCE - length)
}
