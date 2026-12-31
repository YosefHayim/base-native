import { type GlideChange, mixAmounts, mixNumbers } from '../../hooks/use-glide'
import type { DrawnBox } from '../chart/boxes'

// Null is a place without a value, which is something else than zero.
export type HeatValue = number | null
export type HeatValues = readonly (readonly HeatValue[])[]

export interface HeatScale {
  lowest: number
  highest: number
  // The value that has no heat.
  from: number
  // How far from it the most heat is.
  reach: number
}

interface ScaleRequest {
  values: HeatValues
  min: number | undefined
  max: number | undefined
}

// One number per cell, row after row.
export interface HeatMoment {
  // From -1 to 1. Below zero the mark is only an outline.
  heats: readonly number[]
  // 0 without a value, 1 with one.
  strengths: readonly number[]
  growth: number
}

export interface HeatCell {
  row: number
  column: number
}

interface GridSize {
  rowCount: number
  columnCount: number
}

interface CellMove {
  cell: HeatCell | null
  key: string
  grid: GridSize
  isRightToLeft: boolean
}

interface MarkRequest {
  heat: number
  cellWidth: number
  cellHeight: number
  center: { x: number; y: number }
}

const LEGEND_STEPS = [0, 0.25, 0.5, 0.75, 1]
export const CELL_GAP = 2
const SMALLEST_MARK = 0.2
const QUIETEST_MARK = 0.35

// From zero to the highest value. With values below zero, zero lies in the
// middle and both sides are measured with the same ruler.
export function describeHeatScale({
  values,
  min,
  max,
}: ScaleRequest): HeatScale {
  let lowestValue = 0
  let highestValue = 0

  for (const value of values.flat()) {
    if (value != null) {
      lowestValue = Math.min(lowestValue, value)
      highestValue = Math.max(highestValue, value)
    }
  }

  const lowest = min ?? lowestValue
  const highest = max ?? Math.max(lowest, highestValue)

  if (min == null && lowest < 0) {
    const reach = Math.max(-lowest, highest)

    return { lowest, highest, from: 0, reach }
  }

  // Nothing but zeros still needs a ruler.
  if (highest == lowest) {
    return { lowest, highest, from: lowest, reach: 1 }
  }

  return { lowest, highest, from: lowest, reach: highest - lowest }
}

export function readHeat(value: number, scale: HeatScale): number {
  const { lowest, highest, from, reach } = scale
  const keptValue = Math.min(highest, Math.max(lowest, value))

  return (keptValue - from) / reach
}

export function listLegendValues({ lowest, highest }: HeatScale): number[] {
  if (lowest == highest) {
    return [lowest]
  }

  return LEGEND_STEPS.map(function readStep(share) {
    return mixNumbers({ from: lowest, to: highest, share })
  })
}

// Where a value stands between the two ends of the legend, from 0 to 1.
export function readLegendPlace(value: number, scale: HeatScale): number {
  const { lowest, highest } = scale

  if (lowest == highest) {
    return 0.5
  }

  return Math.min(1, Math.max(0, (value - lowest) / (highest - lowest)))
}

export function describeHeatMoment(
  values: HeatValues,
  scale: HeatScale,
): HeatMoment {
  const cells = values.flat()

  return {
    heats: cells.map(function toHeat(value) {
      if (value == null) {
        return 0
      }

      return readHeat(value, scale)
    }),
    strengths: cells.map(function toStrength(value) {
      return Number(value != null)
    }),
    growth: 1,
  }
}

export function mixHeatMoments({
  from,
  to,
  share,
}: GlideChange<HeatMoment>): HeatMoment {
  return {
    heats: mixAmounts({ from: from.heats, to: to.heats, share }),
    strengths: mixAmounts({ from: from.strengths, to: to.strengths, share }),
    growth: mixNumbers({ from: from.growth, to: to.growth, share }),
  }
}

// More heat makes the mark larger as well as stronger, so it can be read
// without seeing any color.
export function placeMark({
  heat,
  cellWidth,
  cellHeight,
  center,
}: MarkRequest): DrawnBox {
  // People compare areas, and the area of a square grows with its side squared.
  const share = mixNumbers({
    from: SMALLEST_MARK,
    to: 1,
    share: Math.sqrt(Math.abs(heat)),
  })
  const width = (cellWidth - CELL_GAP) * share
  const height = (cellHeight - CELL_GAP) * share

  return { x: center.x - width / 2, y: center.y - height / 2, width, height }
}

export function readMarkStrength(heat: number): number {
  return mixNumbers({ from: QUIETEST_MARK, to: 1, share: Math.abs(heat) })
}

export function moveCell({
  cell,
  key,
  grid,
  isRightToLeft,
}: CellMove): HeatCell | null {
  const { row, column } = cell ?? { row: 0, column: 0 }
  let stepRight = 1

  if (isRightToLeft) {
    stepRight = -1
  }

  switch (key) {
    case 'ArrowRight':
      return keepInGrid({ row, column: column + stepRight }, grid)

    case 'ArrowLeft':
      return keepInGrid({ row, column: column - stepRight }, grid)

    case 'ArrowDown':
      return keepInGrid({ row: row + 1, column }, grid)

    case 'ArrowUp':
      return keepInGrid({ row: row - 1, column }, grid)

    case 'Home':
      return { row, column: 0 }

    case 'End':
      return { row, column: grid.columnCount - 1 }
  }

  return null
}

export function keepInGrid(cell: HeatCell, grid: GridSize): HeatCell {
  return {
    row: Math.min(grid.rowCount - 1, Math.max(0, cell.row)),
    column: Math.min(grid.columnCount - 1, Math.max(0, cell.column)),
  }
}

// A screen reader has only forward and back, so it goes on in the next row.
export function stepThroughCells(
  cell: HeatCell,
  step: number,
  { rowCount, columnCount }: GridSize,
): HeatCell {
  const lastPlace = rowCount * columnCount - 1
  const place = cell.row * columnCount + cell.column + step
  const keptPlace = Math.min(lastPlace, Math.max(0, place))

  return {
    row: Math.floor(keptPlace / columnCount),
    column: keptPlace % columnCount,
  }
}
