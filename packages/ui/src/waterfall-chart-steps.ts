import type { DrawnBox } from './chart-boxes'
import { readBarGrowth } from './chart-places'
import { type PlotSize, readAmountX } from './chart-scale'
import { type GlideChange, mixAmounts, mixNumbers } from './use-glide'

export interface WaterfallStart {
  name: string
  amount: number
}

export interface WaterfallChange {
  name: string
  // Above zero the balance rises, below zero it falls.
  change: number
}

// The balance so far. It is counted, so it can never contradict the steps.
export interface WaterfallTotal {
  name: string
  total: true
}

export type WaterfallStep = WaterfallChange | WaterfallTotal

export type WaterfallRowKind = 'total' | 'rise' | 'fall' | 'unchanged'

export interface WaterfallRow {
  name: string
  kind: WaterfallRowKind
  // A total has none.
  change: number | null
  // The two ends of the bar. The bar of a total begins at zero.
  from: number
  to: number
}

interface WaterfallRequest {
  start: WaterfallStart | undefined
  steps: readonly WaterfallStep[]
  endName: string
}

export interface WaterfallMoment {
  from: readonly number[]
  to: readonly number[]
  floor: number
  peak: number
  // How far the drawing has arrived: 0 is nothing yet, 1 is all of it.
  reach: number
}

interface RowPlace {
  row: number
  rowCount: number
  rowHeight: number
  barHeight: number
}

const THINNEST_BAR = 2

export function listWaterfallRows({
  start,
  steps,
  endName,
}: WaterfallRequest): WaterfallRow[] {
  const rows: WaterfallRow[] = []
  let balance = 0

  if (start != null) {
    balance = start.amount
    rows.push(createTotalRow(start.name, balance))
  }

  for (const step of steps) {
    if ('total' in step) {
      rows.push(createTotalRow(step.name, balance))
    } else {
      const balanceAfter = cleanAmount(balance + step.change)

      rows.push({
        name: step.name,
        kind: readChangeKind(step.change),
        change: step.change,
        from: balance,
        to: balanceAfter,
      })

      balance = balanceAfter
    }
  }

  rows.push(createTotalRow(endName, balance))

  return rows
}

function createTotalRow(name: string, balance: number): WaterfallRow {
  return { name, kind: 'total', change: null, from: 0, to: balance }
}

function readChangeKind(change: number): WaterfallRowKind {
  if (change > 0) {
    return 'rise'
  }

  if (change < 0) {
    return 'fall'
  }

  return 'unchanged'
}

// 0.1 + 0.2 is 0.30000000000000004 for a computer.
function cleanAmount(amount: number): number {
  return Number(amount.toPrecision(12))
}

// Zero is always in sight, or the length of a total would lie.
export function describeWaterfallMoment(
  rows: readonly WaterfallRow[],
): WaterfallMoment {
  const to = rows.map(function readEnd(row) {
    return row.to
  })
  const from = rows.map(function readBegin(row) {
    return row.from
  })
  const floor = Math.min(0, ...to)
  let peak = Math.max(0, ...to)

  // A balance that is always zero still needs a scale.
  if (floor == 0 && peak == 0) {
    peak = 1
  }

  return { from, to, floor, peak, reach: 1 }
}

export function mixWaterfallMoments({
  from,
  to,
  share,
}: GlideChange<WaterfallMoment>): WaterfallMoment {
  return {
    from: mixAmounts({ from: from.from, to: to.from, share }),
    to: mixAmounts({ from: from.to, to: to.to, share }),
    floor: mixNumbers({ from: from.floor, to: to.floor, share }),
    peak: mixNumbers({ from: from.peak, to: to.peak, share }),
    reach: mixNumbers({ from: from.reach, to: to.reach, share }),
  }
}

// The bar grows from the balance before it to the balance after it.
export function placeWaterfallBar(
  moment: WaterfallMoment,
  size: PlotSize,
  { row, rowCount, rowHeight, barHeight }: RowPlace,
): DrawnBox {
  const from = moment.from[row] ?? 0
  const to = moment.to[row] ?? 0
  const growth = readBarGrowth({
    reach: moment.reach,
    slot: row,
    slotCount: rowCount,
  })
  const begin = readAmountX(from, size)
  const end = readAmountX(from + (to - from) * growth, size)

  return {
    x: Math.min(begin, end),
    y: rowHeight * row + (rowHeight - barHeight) / 2,
    // A step that changed nothing is still there.
    width: Math.max(THINNEST_BAR, Math.abs(end - begin)),
    height: barHeight,
  }
}

// The balance after the last row, compared with the one before the first step.
export function readChangeSinceStart(
  rows: readonly WaterfallRow[],
  row: number,
  start: WaterfallStart | undefined,
): number {
  const balance = rows[row]?.to ?? 0

  return cleanAmount(balance - (start?.amount ?? 0))
}

// The sign says rise or fall, also to people who don't see the colors.
export function writeSignedAmount(
  amount: number,
  formatValue: (amount: number) => string,
): string {
  const writtenSize = formatValue(Math.abs(amount))

  if (amount > 0) {
    return `+${writtenSize}`
  }

  if (amount < 0) {
    return `-${writtenSize}`
  }

  return writtenSize
}
