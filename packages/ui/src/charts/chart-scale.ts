import { type GlideChange, mixNumbers } from '../hooks/use-glide'

export interface ChartReading {
  label: string
  amount: number
}

export interface ChartSeries {
  name: string
  readings: readonly ChartReading[]
  // Instead of the color of the design.
  color?: string | undefined
}

// The colors that the app gave, one place per series.
export type SeriesColors = readonly (string | undefined)[]

export type ChartType = 'line' | 'area' | 'bars' | 'stacked' | 'steps' | 'dots'
export type ChartAxis = 'vertical' | 'horizontal'

export type SeriesAmounts = readonly (readonly number[])[]

export interface PlotSize {
  width: number
  height: number
  // Room at the edges, so a thick line or a dot is never cut.
  pad: number
  // The amount at the far end of the plot.
  peak: number
  // The amount at the near end. Zero, unless the plot starts elsewhere.
  floor?: number
}

export interface ChartTick {
  amount: number
  // 0 is gone, 1 is fully there.
  strength: number
}

export interface ChartScale {
  peak: number
  ticks: readonly ChartTick[]
}

interface SlotPlace {
  slot: number
  slotCount: number
  room: number
}

const FADE_BEYOND_PLOT = 20

export function listLabels(series: readonly ChartSeries[]): string[] {
  const [firstSeries] = series

  if (firstSeries == null) {
    return []
  }

  return firstSeries.readings.map(function readLabel(reading) {
    return reading.label
  })
}

export function listColors(series: readonly ChartSeries[]): SeriesColors {
  return series.map(function readColor({ color }) {
    return color
  })
}

// One list of amounts for every series, at most as long as the first one.
export function listAmounts(series: readonly ChartSeries[]): number[][] {
  const slotCount = listLabels(series).length

  return series.map(function readSeriesAmounts(oneSeries) {
    const placedReadings = oneSeries.readings.slice(0, slotCount)

    return placedReadings.map(function readAmount(reading) {
      return reading.amount
    })
  })
}

export function sumOfSlot(amounts: SeriesAmounts, slot: number): number {
  let sum = 0

  for (const seriesAmounts of amounts) {
    sum += seriesAmounts[slot] ?? 0
  }

  return sum
}

export function readPeak(
  series: readonly ChartSeries[],
  type: ChartType,
): number {
  const amounts = listAmounts(series)
  let tops = amounts.flat()

  if (type == 'stacked') {
    tops = listLabels(series).map(function addUpSlot(_label, slot) {
      return sumOfSlot(amounts, slot)
    })
  }

  let peak = 0

  // Math.max(...tops) fails with a very long history.
  for (const top of tops) {
    peak = Math.max(peak, top)
  }

  // A chart full of zeros still needs a scale.
  if (peak == 0) {
    return 1
  }

  return peak
}

export function describeScale(peak: number): ChartScale {
  const amounts = [peak, peak / 2, 0]

  const ticks = amounts.map(function showTick(amount) {
    return { amount, strength: 1 }
  })

  return { peak, ticks }
}

// Old numbers move with the scale and fade, new ones arrive with it.
export function mixScales({
  from,
  to,
  share,
}: GlideChange<ChartScale>): ChartScale {
  const knownTicks = from.ticks.map(function moveKnownTick(tick) {
    const strength = mixNumbers({
      from: tick.strength,
      to: Number(hasTick(to, tick.amount)),
      share,
    })

    return { amount: tick.amount, strength }
  })

  const arrivingTicks = to.ticks
    .filter(function isNew(tick) {
      return hasTick(from, tick.amount) == false
    })
    .map(function fadeIn(tick) {
      return { amount: tick.amount, strength: share }
    })

  return {
    peak: mixNumbers({ from: from.peak, to: to.peak, share }),
    ticks: [...knownTicks, ...arrivingTicks],
  }
}

function hasTick(scale: ChartScale, amount: number): boolean {
  return scale.ticks.some(function isSameAmount(tick) {
    return tick.amount == amount
  })
}

// A number that travels past the end of the plot fades before it is out.
export function fadeBeyondPlot(tick: ChartTick, size: PlotSize): number {
  const share = readShare(tick.amount, size)
  const beyond = Math.max(share - 1, -share) * readInnerHeight(size)

  if (beyond <= 0) {
    return tick.strength
  }

  return tick.strength * Math.max(0, 1 - beyond / FADE_BEYOND_PLOT)
}

export function readShare(
  amount: number,
  { floor = 0, peak }: PlotSize,
): number {
  return (amount - floor) / (peak - floor)
}

function readInnerHeight(size: PlotSize): number {
  return size.height - size.pad - size.pad
}

export function readAmountY(amount: number, size: PlotSize): number {
  const innerHeight = readInnerHeight(size)

  return size.pad + innerHeight - readShare(amount, size) * innerHeight
}

export function readAmountX(amount: number, size: PlotSize): number {
  const innerWidth = size.width - size.pad - size.pad

  return size.pad + readShare(amount, size) * innerWidth
}

export function readSlotCenter({ slot, slotCount, room }: SlotPlace): number {
  return (room / slotCount) * (slot + 0.5)
}

export function readSlotAt(
  place: number,
  room: number,
  slotCount: number,
): number {
  const slot = Math.floor((place / room) * slotCount)

  return Math.min(slotCount - 1, Math.max(0, slot))
}

export function writeTick(amount: number): string {
  const tenths = Math.round(amount * 10)

  return String(tenths / 10)
}
