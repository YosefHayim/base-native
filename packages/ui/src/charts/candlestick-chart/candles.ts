import { type GlideChange, mixNumbers } from '../../hooks/use-glide'
import { MISSING_AMOUNT } from '../chart/amounts'
import { type DrawnBox, writeBox, writeHole } from '../chart/boxes'
import { readBarGrowth } from '../chart/places'
import { describeCloseScale } from '../chart/range'
import { type PlotSize, readAmountY } from '../chart/scale'
import {
  type ChartWindow,
  guessWidth,
  isSlotInSight,
  readCenterInWindow,
} from '../chart/window'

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
type Prices = Omit<Candle, 'volume'>

// One day, or several that share a candle.
export interface JoinedDays extends CandleDay {
  // Short enough to stand below the candle.
  firstLabel: string
}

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
// Room for a hollow candle of 3 points and the gap beside it. A thinner one is
// solid, and then only its color says whether the price rose.
const NARROWEST_ROOM = 3.5
const ROUND_DAY_COUNTS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000]

export function pickLatestWindow(
  dayCount: number,
  span: number | undefined,
): ChartWindow {
  const count = Math.min(dayCount, Math.max(1, Math.round(span ?? dayCount)))

  return { first: dayCount - count, count }
}

export function pickDaysPerCandle(dayCount: number, plotWidth: number): number {
  // Until the width is known nobody can say how many fit.
  if (plotWidth <= 0) {
    return 1
  }

  const roundDayCount = ROUND_DAY_COUNTS.find(function hasRoom(daysPerCandle) {
    return Math.ceil(dayCount / daysPerCandle) * NARROWEST_ROOM <= plotWidth
  })

  return roundDayCount ?? Math.ceil((dayCount * NARROWEST_ROOM) / plotWidth)
}

// Counted from the first day, so a new day only changes the last candle.
export function joinDays(
  days: readonly CandleDay[],
  daysPerCandle: number,
): JoinedDays[] {
  const candles: JoinedDays[] = []

  for (const [place, day] of days.entries()) {
    const latestCandle = candles.at(-1)

    if (latestCandle == null || place % daysPerCandle == 0) {
      candles.push({ ...day, firstLabel: day.label })
    } else {
      candles[candles.length - 1] = addDay(latestCandle, day)
    }
  }

  return candles
}

// A day without one of its prices has a gap in place of its candle.
export function hasKnownPrices({ open, high, low, close }: Prices): boolean {
  return [open, high, low, close].every(function isKnown(price) {
    return Number.isFinite(price)
  })
}

function addDay(candle: JoinedDays, day: CandleDay): JoinedDays {
  const { firstLabel } = candle
  const label = `${firstLabel} - ${day.label}`

  if (hasKnownPrices(day) == false) {
    return { ...candle, label }
  }

  if (hasKnownPrices(candle) == false) {
    return { ...day, label, firstLabel }
  }

  const joined: JoinedDays = {
    firstLabel,
    label,
    open: candle.open,
    high: Math.max(candle.high, day.high),
    low: Math.min(candle.low, day.low),
    close: day.close,
  }

  if (candle.volume == null && day.volume == null) {
    return joined
  }

  return { ...joined, volume: readVolume(candle) + readVolume(day) }
}

export function describePriceScale(days: readonly CandleDay[]) {
  let lowest = Number.POSITIVE_INFINITY
  let highest = Number.NEGATIVE_INFINITY

  // Math.min(...lows) fails with a very long history.
  for (const day of days) {
    if (hasKnownPrices(day)) {
      lowest = Math.min(lowest, day.low)
      highest = Math.max(highest, day.high)
    }
  }

  // Not one price is known.
  if (lowest > highest) {
    return describeCloseScale({ lowest: 0, highest: 0 })
  }

  return describeCloseScale({ lowest, highest })
}

// Zero when no day has a volume, and then there is no room for it either.
export function readVolumePeak(days: readonly CandleDay[]): number {
  let peak = 0

  for (const day of days) {
    peak = Math.max(peak, readVolume(day))
  }

  return peak
}

function readVolume({ volume = 0 }: CandleDay): number {
  if (Number.isFinite(volume)) {
    return volume
  }

  return 0
}

export function toCandle(day: CandleDay): Candle {
  return {
    open: day.open,
    high: day.high,
    low: day.low,
    close: day.close,
    volume: readVolume(day),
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
    const candleBefore = from.candles[slot]

    if (candleBefore == null || hasKnownPrices(candleBefore) == false) {
      return mixCandles({ from: foldCandle(candle), to: candle, share })
    }

    return mixCandles({ from: candleBefore, to: candle, share })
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
    const isDrawn =
      isSlotInSight(slot, shownWindow) && hasKnownPrices(targetCandle)

    if (isDrawn == false) {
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
  let widest = 0

  for (const words of longestWords) {
    widest = Math.max(widest, guessWidth(words))
  }

  return widest * AMOUNT_COUNT + gap * (AMOUNT_COUNT - 1) <= room
}

export function writeChange(share: number): string {
  if (Number.isFinite(share) == false) {
    return MISSING_AMOUNT
  }

  const percent = `${Math.abs(share * 100).toFixed(2)}%`

  if (Number(Math.abs(share * 100).toFixed(2)) == 0) {
    return percent
  }

  if (share < 0) {
    return `-${percent}`
  }

  return `+${percent}`
}
