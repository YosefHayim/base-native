import { type GlideChange, mixAmounts, mixNumbers } from '../../hooks/use-glide'
import type { DrawnBox } from '../chart/boxes'
import { placePoints, readBarGrowth } from '../chart/places'
import { describeRangeScale, type RangeScale } from '../chart/range'
import {
  type ChartReading,
  type PlotSize,
  readAmountY,
  readSlotCenter,
} from '../chart/scale'

// A place without a number, such as the average order of a day without orders.
export type LineAmount = number | null

interface LabelMatch {
  label: string
  barReadings: readonly ChartReading[]
  lineReadings: readonly ChartReading[]
}

export interface BarsAndLineMoment {
  bars: readonly number[]
  line: readonly LineAmount[]
  // How far the drawing has arrived: 0 is nothing yet, 1 is all of it.
  reach: number
}

interface BarRequest {
  amount: number
  slot: number
  slotCount: number
  reach: number
  size: PlotSize
}

interface LineDrawing {
  path: string
  // A number without a neighbor has no line, so it is drawn as a dot.
  lonelyDots: readonly LineDot[]
}

export interface LineDot {
  slot: number
  x: number
  y: number
}

const BAR_SHARE = 0.62
const WIDEST_BAR = 36
const THINNEST_BAR = 1

export function readAmounts(readings: readonly ChartReading[]): LineAmount[] {
  return readings.map(readKnownAmount)
}

function readKnownAmount(reading: ChartReading | undefined): LineAmount {
  if (reading == null || Number.isFinite(reading.amount) == false) {
    return null
  }

  return reading.amount
}

// With the same labels in the same order, the first number belongs to the first
// bar, so a week may have two days called "T". Otherwise the label decides. One
// that is there twice could then mean two bars, and a gap is better than the
// number of another day.
export function matchLineToBars(
  barReadings: readonly ChartReading[],
  lineReadings: readonly ChartReading[],
): LineAmount[] {
  const isInSameOrder = lineReadings.every(function hasLabelOfBar(
    { label },
    slot,
  ) {
    return label == barReadings[slot]?.label
  })

  return barReadings.map(function findLineAmount({ label }, slot) {
    if (isInSameOrder) {
      return readKnownAmount(lineReadings[slot])
    }

    return findAmountOfLabel({ label, barReadings, lineReadings })
  })
}

function findAmountOfLabel({
  label,
  barReadings,
  lineReadings,
}: LabelMatch): LineAmount {
  function hasLabel(reading: ChartReading) {
    return reading.label == label
  }

  const barsWithLabel = barReadings.filter(hasLabel)
  const numbersWithLabel = lineReadings.filter(hasLabel)

  if (barsWithLabel.length > 1 || numbersWithLabel.length > 1) {
    return null
  }

  return readKnownAmount(numbersWithLabel[0])
}

// A bar that nobody knows has no height, and a point of the line is left out.
export function placeMissingAtZero(amounts: readonly LineAmount[]): number[] {
  return amounts.map(function readPlace(amount) {
    return amount ?? 0
  })
}

// People compare the lengths of bars, so their scale always includes zero.
export function describeBarScale(amounts: readonly number[]): RangeScale {
  const lowest = Math.min(0, ...amounts)
  const highest = Math.max(0, ...amounts)

  if (lowest == 0 && highest == 0) {
    return createZeroScale()
  }

  return describeRangeScale({ lowest, highest })
}

// A line shows how a number moves, so its scale may start close under it. The
// two ends are written beside it.
export function describeLineScale(amounts: readonly LineAmount[]): RangeScale {
  const knownAmounts = listKnownAmounts(amounts)

  const hasOnlyZeros = knownAmounts.every(function isZero(amount) {
    return amount == 0
  })

  // Also true when no number is known at all.
  if (hasOnlyZeros) {
    return createZeroScale()
  }

  const scale = describeRangeScale({
    lowest: Math.min(...knownAmounts),
    highest: Math.max(...knownAmounts),
  })

  const outerTicks = scale.ticks.filter(function isAtAnEnd({ amount }) {
    return amount == scale.floor || amount == scale.peak
  })

  return { ...scale, ticks: outerTicks }
}

// Bars and line in the same unit stand on one scale, so they can be compared.
export function describeSharedScale(
  bars: readonly number[],
  line: readonly LineAmount[],
): RangeScale {
  const knownAmounts = listKnownAmounts(line)

  return describeBarScale([...bars, ...knownAmounts])
}

function listKnownAmounts(amounts: readonly LineAmount[]): number[] {
  return amounts.filter(function isKnown(amount) {
    return amount != null
  })
}

function createZeroScale(): RangeScale {
  return { floor: 0, peak: 1, step: 1, ticks: [{ amount: 0, strength: 1 }] }
}

// From the zero line upwards, or downwards for an amount below zero.
export function placeBar({
  amount,
  slot,
  slotCount,
  reach,
  size,
}: BarRequest): DrawnBox {
  const slotWidth = size.width / slotCount
  const wantedWidth = Math.min(WIDEST_BAR, slotWidth * BAR_SHARE)
  const width = Math.max(THINNEST_BAR, wantedWidth)
  const center = readSlotCenter({ slot, slotCount, room: size.width })
  const growth = readBarGrowth({ reach, slot, slotCount })
  const zeroLine = readAmountY(0, size)
  const barEnd = readAmountY(amount * growth, size)

  return {
    x: center - width / 2,
    y: Math.min(zeroLine, barEnd),
    width,
    height: Math.abs(barEnd - zeroLine),
  }
}

// A missing number leaves a gap. Nobody measured what lies in between.
export function drawLine(
  amounts: readonly LineAmount[],
  size: PlotSize,
): LineDrawing {
  const dots = placeLineDots(amounts, size)
  const pathParts: string[] = []
  const lonelyDots: LineDot[] = []

  for (const [index, dot] of dots.entries()) {
    const followsNeighbor = dots[index - 1]?.slot == dot.slot - 1
    const leadsToNeighbor = dots[index + 1]?.slot == dot.slot + 1

    if (followsNeighbor) {
      pathParts.push(`L ${dot.x} ${dot.y}`)
    } else {
      pathParts.push(`M ${dot.x} ${dot.y}`)
    }

    if (followsNeighbor == false && leadsToNeighbor == false) {
      lonelyDots.push(dot)
    }
  }

  return { path: pathParts.join(' '), lonelyDots }
}

export function placeLineDots(
  amounts: readonly LineAmount[],
  size: PlotSize,
): LineDot[] {
  const points = placePoints({
    amounts: placeMissingAtZero(amounts),
    size,
    fromEdgeToEdge: false,
  })

  const dots = points.map(function addSlot(point, slot) {
    return { ...point, slot }
  })

  return dots.filter(function isKnown({ slot }) {
    return amounts[slot] != null
  })
}

export function mixBarsAndLine({
  from,
  to,
  share,
}: GlideChange<BarsAndLineMoment>): BarsAndLineMoment {
  const line = to.line.map(function mixLineAmount(amount, slot) {
    const amountBefore = from.line[slot]

    if (amount == null || amountBefore == null) {
      return amount
    }

    return mixNumbers({ from: amountBefore, to: amount, share })
  })

  return {
    bars: mixAmounts({ from: from.bars, to: to.bars, share }),
    line,
    reach: mixNumbers({ from: from.reach, to: to.reach, share }),
  }
}
