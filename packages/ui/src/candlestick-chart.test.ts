import { describe, expect, test } from 'vitest'

import {
  type CandleDay,
  describePriceScale,
  fitInOneRow,
  joinDays,
  mixCandlesMoments,
  pickDaysPerCandle,
  pickLatestWindow,
  placeBody,
  placeWicks,
  readChangeShare,
  readVolumePeak,
  toCandle,
  writeCandlePaths,
  writeChange,
} from './candlestick-chart-candles'
import { describeCloseScale, writeRangeTick } from './chart-range'
import { type PlotSize, readAmountY } from './chart-scale'
import {
  describeWindowView,
  mixWindowViews,
  readLabelStep,
} from './chart-window'

const size: PlotSize = {
  width: 240,
  height: 176,
  pad: 8,
  floor: 40,
  peak: 60,
}

const days: readonly CandleDay[] = [
  { label: '3 May', open: 48, high: 52, low: 46, close: 51 },
  { label: '4 May', open: 50, high: 53, low: 47, close: 48 },
  { label: '5 May', open: 48, high: 50, low: 43, close: 44 },
]

const risingDay = { open: 48, high: 52, low: 46, close: 51, volume: 0 }

describe('the shown days', function describeShownDays() {
  test('a span shows the latest days', function showsLatest() {
    expect(pickLatestWindow(64, 22)).toEqual({ first: 42, count: 22 })
  })

  test('a span longer than the history shows everything', function showsAll() {
    expect(pickLatestWindow(3, 22)).toEqual({ first: 0, count: 3 })
    expect(pickLatestWindow(3, undefined)).toEqual({ first: 0, count: 3 })
  })
})

describe('the price scale', function describeScale() {
  test('every price is inside, and the numbers beside it are round', function fitsPrices() {
    const scale = describePriceScale(days)

    expect(scale.floor).toBeLessThan(43)
    expect(scale.peak).toBeGreaterThan(53)
    expect(
      scale.ticks.map(function readAmount(tick) {
        return tick.amount
      }),
    ).toEqual([45, 47.5, 50, 52.5])
  })

  test('a price that never moved stands in the middle', function centersFlat() {
    const scale = describeCloseScale({ lowest: 50, highest: 50 })

    expect((scale.floor + scale.peak) / 2).toBe(50)
    expect(scale.ticks.length).toBeGreaterThan(1)
  })

  test('large prices are written short, all with the same decimals', function writesShort() {
    const scale = describeCloseScale({ lowest: 1_231_800, highest: 1_303_500 })

    expect(writeRangeTick(1_300_000, scale)).toBe('1.30M')
    expect(writeRangeTick(1_280_000, scale)).toBe('1.28M')
  })

  test('prices below zero have a place on the scale', function keepsNegative() {
    const scale = describeCloseScale({ lowest: -61, highest: 96 })
    const plot = { ...size, floor: scale.floor, peak: scale.peak }

    expect(readAmountY(-61, plot)).toBeLessThan(plot.height - plot.pad)
    expect(readAmountY(-61, plot)).toBeGreaterThan(readAmountY(0, plot))
  })
})

describe('one candle', function describeCandle() {
  const place = { candle: risingDay, center: 20.5, width: 7, size }

  test('its body reaches from the open to the close', function drawsBody() {
    const body = placeBody(place)

    expect(body.y).toBeCloseTo(readAmountY(51, size))
    expect(body.y + body.height).toBeCloseTo(readAmountY(48, size))
  })

  test('its lines stop at the body, so a hollow body stays empty', function drawsLines() {
    const body = placeBody(place)
    const [upperLine, lowerLine] = placeWicks(place)

    expect(upperLine?.y).toBeCloseTo(readAmountY(52, size))
    expect((upperLine?.y ?? 0) + (upperLine?.height ?? 0)).toBeCloseTo(body.y)
    expect(lowerLine?.y).toBeCloseTo(body.y + body.height)
  })

  test('a day that closed where it opened can still be seen', function keepsFlatDay() {
    const flatDay = { ...risingDay, close: 48 }

    expect(placeBody({ ...place, candle: flatDay }).height).toBeGreaterThan(1)
  })
})

describe('the change of a day', function describeChange() {
  test('it is measured from the close of the day before', function usesDayBefore() {
    expect(readChangeShare(days, 1)).toBeCloseTo((48 - 51) / 51)
  })

  test('the first day is measured from its own open', function usesOpen() {
    expect(readChangeShare(days, 0)).toBeCloseTo((51 - 48) / 48)
  })

  test('a price that rises from below zero has gone up', function risesFromBelow() {
    const windyDays = [
      { label: '7 May', open: -21, high: 6, low: -54, close: -46 },
      { label: '8 May', open: -46, high: 18, low: -61, close: 9 },
    ]

    expect(readChangeShare(windyDays, 1)).toBeGreaterThan(0)
  })

  test('it says up or down with a sign, and nothing for no change', function writesSign() {
    expect(writeChange(0.0364)).toBe('+3.64%')
    expect(writeChange(-0.0056)).toBe('-0.56%')
    expect(writeChange(-0.000001)).toBe('0.00%')
  })
})

describe('many days', function describeManyDays() {
  const week = [
    { label: '3 May', open: 48, high: 52, low: 46, close: 51, volume: 10 },
    { label: '4 May', open: 51, high: 58, low: 47, close: 48, volume: 20 },
    { label: '5 May', open: 47, high: 50, low: 43, close: 44, volume: 5 },
    { label: '6 May', open: 44, high: 49, low: 44, close: 45, volume: 5 },
  ]

  function listDays(dayCount: number): CandleDay[] {
    return Array.from({ length: dayCount }, function createDay(_, place) {
      return { label: `Day ${place}`, open: 42, high: 58, low: 41, close: 56 }
    })
  }

  test('several days in one candle keep the first open, the last close and both ends', function joinsDays() {
    const [firstCandle, lastCandle] = joinDays(week, 3)

    expect(firstCandle).toEqual({
      label: '3 May - 5 May',
      firstLabel: '3 May',
      open: 48,
      high: 58,
      low: 43,
      close: 44,
      volume: 35,
    })
    expect(lastCandle).toMatchObject({ label: '6 May', open: 44, close: 45 })
  })

  test('days without a volume do not get one', function keepsMissingVolume() {
    expect(readVolumePeak(joinDays(days, 2))).toBe(0)
  })

  test('days are only joined when there is no room for each of them', function joinsWhenNeeded() {
    expect(pickDaysPerCandle(64, 242)).toBe(1)
    expect(pickDaysPerCandle(64, 139)).toBe(2)
    expect(pickDaysPerCandle(250, 242)).toBe(5)
    expect(pickDaysPerCandle(64, 0)).toBe(1)
  })

  test('a day that ended higher is hollow and one that ended lower is solid, however many there are', function keepsForm() {
    for (const dayCount of [3, 64, 250, 2500, 200_000]) {
      for (const plotWidth of [139, 242, 900]) {
        const daysPerCandle = pickDaysPerCandle(dayCount, plotWidth)
        const candles = joinDays(listDays(dayCount), daysPerCandle).map(
          toCandle,
        )
        const fallingCandles = candles.map(function turnAround(candle) {
          return { ...candle, open: candle.close, close: candle.open }
        })
        const drawing = {
          shownWindow: { first: 0, count: candles.length },
          size: { ...size, width: plotWidth },
          volumeHeight: 0,
        }
        const moment = { candles, volumePeak: 0, growth: 1 }
        const risen = writeCandlePaths({ ...drawing, moment })
        const fallen = writeCandlePaths({
          ...drawing,
          moment: { ...moment, candles: fallingCandles },
        })

        expect(risen.risingHoles.split('M')).toHaveLength(candles.length + 1)
        expect(fallen.risingHoles).toBe('')
        expect(fallen.falling).not.toBe('')
      }
    }
  })

  test('a very long history still has its scale', function scalesLongHistory() {
    const longHistory = listDays(300_000)

    expect(describePriceScale(longHistory).peak).toBeGreaterThan(58)
    expect(readVolumePeak(longHistory)).toBe(0)
  })
})

describe('the four amounts above the chart', function describeAmounts() {
  test('they share one row only when the longest fits four times', function pairsAmounts() {
    const longestWords = ['€51.60', 'Volume']

    expect(fitInOneRow({ longestWords, room: 250, gap: 16 })).toBe(true)
    expect(fitInOneRow({ longestWords, room: 200, gap: 16 })).toBe(false)
  })
})

describe('new days', function describeNewDays() {
  test('a new day opens from its first price, the others keep theirs', function opensDay() {
    const newDay = { label: '6 May', open: 44, high: 49, low: 42, close: 49 }
    const from = {
      candles: days.map(toCandle),
      volumePeak: 0,
      growth: 1,
    }
    const to = { ...from, candles: [...days, newDay].map(toCandle) }
    const halfway = mixCandlesMoments({ from, to, share: 0.5 })

    expect(halfway.candles[0]).toEqual(from.candles[0])
    expect(halfway.candles[3]).toMatchObject({ open: 44, close: 46.5 })
  })

  test('without a volume there is no room for it', function hidesVolume() {
    expect(readVolumePeak(days)).toBe(0)
  })
})

describe('the names below', function describeNames() {
  const labels = ['12 Apr', '19 Apr', '26 Apr', '3 May', '10 May', '17 May']

  test('they keep enough room to be read', function keepsRoom() {
    const wide = { shownWindow: { first: 0, count: 6 }, labels, plotWidth: 480 }

    expect(readLabelStep(wide)).toBe(1)
    expect(readLabelStep({ ...wide, plotWidth: 240 })).toBe(2)
  })

  test('a last name that would touch the one before it is left out', function dropsLast() {
    const dates = Array.from({ length: 22 }, function writeDate(_, place) {
      return `${place + 1} Mar`
    })
    const shownWindow = { first: 0, count: 22 }
    const view = describeWindowView({
      shownWindow,
      labels: dates,
      plotWidth: 180,
    })
    const shownSlots = view.labels.map(function readSlot(label) {
      return label.slot
    })

    expect(shownSlots).toEqual([0, 7, 14])
  })

  test('two names never fade into each other', function fadesInTurn() {
    const from = { first: 0, count: 6, labels: [{ slot: 2, strength: 1 }] }
    const to = { first: 0, count: 6, labels: [{ slot: 3, strength: 1 }] }

    for (const share of [0.2, 0.5, 0.8]) {
      const visible = mixWindowViews({ from, to, share }).labels.filter(
        function isVisible(label) {
          return label.strength > 0
        },
      )

      expect(visible.length).toBeLessThanOrEqual(1)
    }
  })
})
