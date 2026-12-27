import { type DrawnBox, writeBox, writeHole } from './chart-boxes'
import { readBarGrowth } from './chart-places'
import { describeCloseScale } from './chart-range'
import { type PlotSize, readAmountY } from './chart-scale'
import {
  type ChartWindow,
  guessWidth,
  isSlotInSight,
  readCenterInWindow,
} from './chart-window'
import { type GlideChange, mixNumbers } from './use-glide'

export interface CandleDay {
  label: string
  open: number
  high: number
  low: number
  close: number
  // How much changed hands.
  volume?: number
}

type Candle = Required<Omit<CandleDay, 'label'>>

export interface CandlesMoment {
  candles: readonly Candle[]
  volumePeak: number
  // How far the candles have opened, from 0 to 1.
  growth: number
}

interface CandlesRequest {
  moment: CandlesMoment
  shownWindow: ChartWindow
  size: PlotSize
  volumeHeight: number
}

interface CandlePlace {
  candle: Candle
  center: number
  width: number
  size: PlotSize
}

export interface CandlePaths {
  // Boxes and lines of the days that ended higher. The holes lie on top.
  rising: string
  risingHoles: string
  falling: string
  risingVolume: string
  risingVolumeHoles: string
  fallingVolume: string
}

interface RowRequest {
  longestWords: readonly string[]
  room: number
  gap: number
}

const AMOUNT_COUNT = 4
const WIDEST_CANDLE = 17
const CANDLE_SHARE = 0.68
const CANDLE_OUTLINE = 1.5
const NARROW_CANDLE = 5
const THINNEST_BODY = 1.5
const LOWEST_VOLUME = 1

export function pickLatestWindow(
  dayCount: number,
  span: number | undefined,
): ChartWindow {
  const count = Math.min(dayCount, Math.max(1, Math.round(span ?? dayCount)))

  return { first: dayCount - count, count }
}

export function describePriceScale(days: readonly CandleDay[]) {
  const lows = days.map(function readLow(day) {
    return day.low
  })
  const highs = days.map(function readHigh(day) {
    return day.high
  })

  return describeCloseScale({
    lowest: Math.min(...lows),
    highest: Math.max(...highs),
  })
}

// Zero when no day has a volume, and then there is no room for it either.
export function readVolumePeak(days: readonly CandleDay[]): number {
  const volumes = days.map(function readVolume(day) {
    return day.volume ?? 0
  })

  return Math.max(0, ...volumes)
}

export function toCandle(day: CandleDay): Candle {
  return {
    open: day.open,
    high: day.high,
    low: day.low,
    close: day.close,
    volume: day.volume ?? 0,
  }
}

// How a day looks before it has opened: a line at its first price.
function foldCandle({ open }: Candle): Candle {
  return { open, high: open, low: open, close: open, volume: 0 }
}

export function mixCandlesMoments({
  from,
  to,
  share,
}: GlideChange<CandlesMoment>): CandlesMoment {
  const candles = to.candles.map(function mixCandle(candle, slot) {
    const startCandle = from.candles[slot] ?? foldCandle(candle)

    return mixCandles({ from: startCandle, to: candle, share })
  })

  return {
    candles,
    volumePeak: mixNumbers({ from: from.volumePeak, to: to.volumePeak, share }),
    growth: mixNumbers({ from: from.growth, to: to.growth, share }),
  }
}

function mixCandles({ from, to, share }: GlideChange<Candle>): Candle {
  return {
    open: mixNumbers({ from: from.open, to: to.open, share }),
    high: mixNumbers({ from: from.high, to: to.high, share }),
    low: mixNumbers({ from: from.low, to: to.low, share }),
    close: mixNumbers({ from: from.close, to: to.close, share }),
    volume: mixNumbers({ from: from.volume, to: to.volume, share }),
  }
}

export function writeCandlePaths({
  moment,
  shownWindow,
  size,
  volumeHeight,
}: CandlesRequest): CandlePaths {
  const slotWidth = size.width / shownWindow.count
  const width = pickCandleWidth(slotWidth)
  const rising: string[] = []
  const risingHoles: string[] = []
  const falling: string[] = []
  const risingVolume: string[] = []
  const risingVolumeHoles: string[] = []
  const fallingVolume: string[] = []

  for (const [slot, targetCandle] of moment.candles.entries()) {
    if (isSlotInSight(slot, shownWindow) == false) {
      continue
    }

    const growth = readBarGrowth({
      reach: moment.growth,
      slot: Math.max(0, slot - shownWindow.first),
      slotCount: shownWindow.count,
    })
    const candle = mixCandles({
      from: foldCandle(targetCandle),
      to: targetCandle,
      share: growth,
    })
    const center = readCenterInWindow({
      slot,
      shownWindow,
      plotWidth: size.width,
    })
    const place = { candle, center: snapToPixel(center), width, size }
    const body = placeBody(place)
    const lines = placeWicks(place).map(writeBox)

    const volumeBox = placeVolume({
      place,
      volumePeak: moment.volumePeak,
      volumeHeight,
    })

    if (candle.close >= candle.open) {
      rising.push(writeBox(body), ...lines)
      risingHoles.push(writeHole(body, pickOutline(width)))
      risingVolume.push(writeBox(volumeBox))
      risingVolumeHoles.push(writeHole(volumeBox, 1))
    } else {
      falling.push(writeBox(body), ...lines)
      fallingVolume.push(writeBox(volumeBox))
    }
  }

  return {
    rising: rising.join(' '),
    risingHoles: risingHoles.join(' '),
    falling: falling.join(' '),
    risingVolume: risingVolume.join(' '),
    risingVolumeHoles: risingVolumeHoles.join(' '),
    fallingVolume: fallingVolume.join(' '),
  }
}

// An odd number of points, so the line stands exactly in the middle.
function pickCandleWidth(slotWidth: number): number {
  const roomyWidth = Math.min(WIDEST_CANDLE, slotWidth * CANDLE_SHARE)
  const halfWidth = Math.round((roomyWidth - 1) / 2)
  const width = halfWidth * 2 + 1

  // Two days never touch each other.
  if (width >= slotWidth) {
    return 1
  }

  return width
}

function pickOutline(width: number): number {
  if (width <= NARROW_CANDLE) {
    return 1
  }

  return CANDLE_OUTLINE
}

function snapToPixel(center: number): number {
  return Math.floor(center) + 0.5
}

export function placeBody({ candle, center, width, size }: CandlePlace) {
  const openY = readAmountY(candle.open, size)
  const closeY = readAmountY(candle.close, size)
  const top = Math.min(openY, closeY)
  const height = Math.max(THINNEST_BODY, Math.abs(openY - closeY))

  return { x: center - width / 2, y: top, width, height }
}

// The line from the highest to the lowest price, without the part behind the
// body, so a hollow body stays empty.
export function placeWicks({
  candle,
  center,
  width,
  size,
}: CandlePlace): DrawnBox[] {
  const body = placeBody({ candle, center, width, size })
  const highY = readAmountY(candle.high, size)
  const lowY = readAmountY(candle.low, size)
  const bodyBottom = body.y + body.height
  const line = { x: center - 0.5, width: 1 }

  return [
    { ...line, y: highY, height: body.y - highY },
    { ...line, y: bodyBottom, height: lowY - bodyBottom },
  ]
}

interface VolumePlace {
  place: CandlePlace
  volumePeak: number
  volumeHeight: number
}

function placeVolume({
  place,
  volumePeak,
  volumeHeight,
}: VolumePlace): DrawnBox {
  const { candle, center, width } = place
  let height = 0

  if (candle.volume > 0 && volumePeak > 0) {
    const fullHeight = (candle.volume / volumePeak) * volumeHeight

    height = Math.max(LOWEST_VOLUME, fullHeight)
  }

  return { x: center - width / 2, y: volumeHeight - height, width, height }
}

// Compared with the day before. The very first day has only its own start.
export function readChangeShare(
  days: readonly CandleDay[],
  slot: number,
): number {
  const day = days[slot]

  if (day == null) {
    return 0
  }

  const before = days[slot - 1]?.close ?? day.open

  if (before == 0) {
    return 0
  }

  return (day.close - before) / Math.abs(before)
}

// Open, high, low and volume, each as wide as the longest of them.
export function fitInOneRow({ longestWords, room, gap }: RowRequest): boolean {
  const widest = Math.max(0, ...longestWords.map(guessWidth))

  return widest * AMOUNT_COUNT + gap * (AMOUNT_COUNT - 1) <= room
}

export function writeChange(share: number): string {
  const percent = `${Math.abs(share * 100).toFixed(2)}%`

  if (Number(Math.abs(share * 100).toFixed(2)) == 0) {
    return percent
  }

  if (share < 0) {
    return `-${percent}`
  }

  return `+${percent}`
}
