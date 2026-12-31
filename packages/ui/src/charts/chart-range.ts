import type { GlideChange } from '../hooks/use-glide'
import {
  type ChartScale,
  type ChartSeries,
  type ChartType,
  describeScale,
  listAmounts,
  mixScales,
  readPeak,
} from './chart-scale'
import { type AmountRange, readDrawnRange } from './chart-stack'

// A scale that may start anywhere: below zero, or close under a price.
export interface RangeScale extends ChartScale {
  step: number
}

interface AmountUnit {
  size: number
  sign: string
  startsAt: number
}

const MOST_STEPS = 3
const MOST_CLOSE_STEPS = 5
const CLOSE_ROOM = 0.03
const ROUND_STEPS = [1, 2, 2.5, 5, 10]
const MOST_DECIMALS = 3

// Short enough for the column beside a plot.
const AMOUNT_UNITS: readonly AmountUnit[] = [
  { size: 1e12, sign: 'T', startsAt: 1e12 },
  { size: 1e9, sign: 'B', startsAt: 1e9 },
  { size: 1e6, sign: 'M', startsAt: 1e6 },
  { size: 1e3, sign: 'K', startsAt: 1e4 },
]

const PLAIN_UNIT: AmountUnit = { size: 1, sign: '', startsAt: 0 }

// From zero to the highest amount. When something was lost, the scale starts at
// a round number below zero.
export function describeChartScale(
  series: readonly ChartSeries[],
  type: ChartType,
): ChartScale {
  const drawnRange = readDrawnRange(listAmounts(series), type == 'stacked')

  if (drawnRange.lowest < 0) {
    return describeRangeScale(drawnRange)
  }

  return describeScale(readPeak(series, type))
}

// Ends on round numbers that enclose every amount.
export function describeRangeScale(range: AmountRange): RangeScale {
  const { lowest, highest } = widenFlatRange(range)
  const step = pickRoundStep((highest - lowest) / MOST_STEPS)
  const firstStep = Math.floor(cleanNumber(lowest / step))
  const lastStep = Math.ceil(cleanNumber(highest / step))
  const places = Array.from({ length: lastStep - firstStep + 1 }).keys()

  const ticks = Array.from(places, function showTick(place) {
    return { amount: cleanNumber((firstStep + place) * step), strength: 1 }
  })

  return {
    floor: cleanNumber(firstStep * step),
    peak: cleanNumber(lastStep * step),
    step,
    ticks,
  }
}

// Fits closely around the amounts, with the round numbers inside. For prices,
// where nobody compares lengths from zero.
export function describeCloseScale(range: AmountRange): RangeScale {
  const { lowest, highest } = widenFlatRange(range)
  const room = (highest - lowest) * CLOSE_ROOM
  const floor = cleanNumber(lowest - room)
  const peak = cleanNumber(highest + room)
  const step = pickRoundStep((peak - floor) / MOST_CLOSE_STEPS)
  const firstStep = Math.ceil(cleanNumber(floor / step))
  const lastStep = Math.floor(cleanNumber(peak / step))
  const places = Array.from({ length: lastStep - firstStep + 1 }).keys()

  const ticks = Array.from(places, function showTick(place) {
    return { amount: cleanNumber((firstStep + place) * step), strength: 1 }
  })

  return { floor, peak, step, ticks }
}

// One price that never moved still needs room above and below its line.
function widenFlatRange({ lowest, highest }: AmountRange): AmountRange {
  if (lowest != highest) {
    return { lowest, highest }
  }

  const room = Math.max(1, Math.abs(highest) / 10)

  return { lowest: lowest - room, highest: highest + room }
}

function pickRoundStep(roughStep: number): number {
  const magnitude = 10 ** Math.floor(Math.log10(roughStep))

  const roundStep = ROUND_STEPS.find(function isEnough(step) {
    return step * magnitude >= roughStep
  })

  return cleanNumber((roundStep ?? 10) * magnitude)
}

// 0.1 + 0.2 is 0.30000000000000004 for a computer.
function cleanNumber(amount: number): number {
  return Number(amount.toPrecision(12))
}

export function mixRangeScales({
  from,
  to,
  share,
}: GlideChange<RangeScale>): RangeScale {
  const mixedScale = mixScales({ from, to, share })

  return { ...mixedScale, step: to.step }
}

// Every number beside a plot has the same unit and the same decimals.
export function writeRangeTick(amount: number, scale: RangeScale): string {
  const farthest = Math.max(Math.abs(scale.floor), Math.abs(scale.peak))
  const unit = pickUnit(farthest)

  const decimals = Math.max(
    countDecimals(scale.step / unit.size),
    countDecimals(amount / unit.size),
  )

  if (amount == 0) {
    return '0'
  }

  return `${(amount / unit.size).toFixed(decimals)}${unit.sign}`
}

export function writeShortAmount(amount: number): string {
  const unit = pickUnit(Math.abs(amount))
  const tenths = Math.round((amount / unit.size) * 10)

  return `${tenths / 10}${unit.sign}`
}

function pickUnit(amount: number): AmountUnit {
  const fittingUnit = AMOUNT_UNITS.find(function isLargeEnough(unit) {
    return amount >= unit.startsAt
  })

  return fittingUnit ?? PLAIN_UNIT
}

function countDecimals(amount: number): number {
  const [, decimals = ''] = String(cleanNumber(amount)).split('.')

  return Math.min(MOST_DECIMALS, decimals.length)
}
