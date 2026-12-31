import { describe, expect, test } from 'vitest'

import { mixAmounts } from '../hooks/use-glide'
import { readPortion, writeSpokenGauge } from './activity-gauge/rules'
import {
  type CandleDay,
  describePriceScale,
  joinDays,
  mixCandlesMoments,
  readChangeShare,
  readVolumePeak,
  toCandle,
  writeCandlePaths,
  writeChange,
} from './candlestick-chart/candles'
import { findBiggestDrop, measureSteps, writeShare } from './funnel-chart/steps'
import { listStackSums, placeGroupedBars } from './grouped-bars/places'
import { readShares } from './metric/drawing'
import {
  describeScatterScales,
  keepPlacedPoints,
  placeScatterPoints,
} from './scatter-chart/points'
import { pickStep } from './streak-map/weeks'
import { placeParts } from './treemap/areas'
import { readTrend } from './trend-line/rules'

const UNKNOWN = Number.NaN
const size = { width: 240, height: 176, pad: 8, floor: 40, peak: 60 }

const days: readonly CandleDay[] = [
  { label: '3 May', open: 48, high: 52, low: 46, close: 51, volume: 20 },
  {
    label: '4 May',
    open: UNKNOWN,
    high: 53,
    low: 47,
    close: 48,
    volume: UNKNOWN,
  },
  { label: '5 May', open: 48, high: 50, low: 43, close: 44, volume: 30 },
]

function drawCandles(shownDays: readonly CandleDay[]) {
  return writeCandlePaths({
    moment: { candles: shownDays.map(toCandle), volumePeak: 30, growth: 1 },
    shownWindow: { first: 0, count: 3 },
    size,
    volumeHeight: 30,
  })
}

describe('a missing price', function describeMissingPrice() {
  test('its day has a gap, and the other days stay', function leavesOneGap() {
    const { rising, falling } = drawCandles(days)

    expect(rising).not.toBe('')
    expect(falling).not.toBe('')
    expect(`${rising} ${falling}`).not.toContain('NaN')
  })

  test('the scale and the volumes follow the known days', function keepsScale() {
    const [monday, , wednesday] = days
    const knownDays = [monday, wednesday].filter(function isThere(day) {
      return day != null
    })

    expect(describePriceScale(days)).toEqual(describePriceScale(knownDays))
    expect(readVolumePeak(days)).toBe(30)
  })

  test('days that share a candle use the known ones', function joinsKnownDays() {
    const [candle] = joinDays(days, 3)

    expect(candle).toMatchObject({
      label: '3 May - 5 May',
      open: 48,
      high: 52,
      low: 43,
      close: 44,
      volume: 50,
    })
  })

  test('a candle whose first day is missing starts on the next one', function startsLater() {
    const [candle] = joinDays(days.slice(1), 2)

    expect(candle).toMatchObject({ firstLabel: '4 May', open: 48, close: 44 })
  })

  test('once it is known, its candle opens in its own place', function opensLate() {
    const [, unknownDay, knownDay] = days.map(toCandle)
    const from = {
      candles: [unknownDay ?? risingDay],
      volumePeak: 0,
      growth: 1,
    }
    const to = { candles: [knownDay ?? risingDay], volumePeak: 0, growth: 1 }
    const between = mixCandlesMoments({ from, to, share: 0.5 })

    expect(between.candles[0]?.open).toBe(48)
  })

  test('nobody can say how much the price changed', function saysNothing() {
    const monthAfter = [
      ...days.slice(0, 1),
      { label: '4 May', open: 1, high: 1, low: 1, close: UNKNOWN },
    ]

    expect(writeChange(readChangeShare(monthAfter, 1))).toBe('–')
  })
})

const risingDay = { open: 48, high: 52, low: 46, close: 51, volume: 0 }

describe('a missing amount', function describeMissingAmount() {
  test('grouped bars leave one gap, and its stack has no sum', function groups() {
    const bars = placeGroupedBars({
      moment: {
        amounts: [[50, UNKNOWN, 55]],
        stacking: 0,
        growth: 1,
        naming: 0,
      },
      shownWindow: { first: 0, count: 3 },
      size,
      gap: 6,
    })
    const drawnSlots = bars.map(function readSlot({ slot }) {
      return slot
    })

    expect(drawnSlots).toEqual([0, 2])
    expect(listStackSums([[50, UNKNOWN, 55]], 1)).toEqual([])
  })

  test('a small line keeps the heights of its known amounts', function keepsLine() {
    expect(readShares([30, UNKNOWN, 60], 'line')).toEqual([0, UNKNOWN, 1])
  })

  test('a trend goes from the first to the last known amount', function keepsTrend() {
    expect(readTrend([UNKNOWN, 200, 90, 250, UNKNOWN])).toEqual({
      direction: 'up',
      share: 0.25,
    })
  })

  test('an amount that becomes known is there at once', function arrives() {
    expect(
      mixAmounts({ from: [UNKNOWN, 10], to: [40, 20], share: 0.5 }),
    ).toEqual([40, 15])
  })

  test('a point without a place is left out, and the others keep theirs', function scatters() {
    const groups = keepPlacedPoints([
      {
        name: 'Old town',
        points: [
          { x: 40, y: 200, size: UNKNOWN },
          { x: UNKNOWN, y: 300 },
          { x: 80, y: 400, size: 9 },
        ],
      },
    ])
    const scales = describeScatterScales(groups)
    const marks = placeScatterPoints({
      groups,
      scales,
      plotWidth: 300,
      plotHeight: 200,
    })

    expect(marks).toHaveLength(2)

    for (const { x, y, radius } of marks) {
      expect(Number.isFinite(x + y + radius)).toBe(true)
    }
  })

  test('a step that nobody counted is compared with nothing', function funnels() {
    const steps = measureSteps([
      { name: 'Shop', amount: 1000 },
      { name: 'Basket', amount: UNKNOWN },
      { name: 'Address', amount: 300 },
      { name: 'Paid', amount: 90 },
    ])
    const [, basket, address] = steps

    expect(basket).toMatchObject({ shareOfBefore: null, lostBefore: 0 })
    expect(writeShare(basket?.shareOfFirst ?? 0)).toBe('–')
    expect(address).toMatchObject({ shareOfFirst: 0.3, shareOfBefore: null })
    expect(findBiggestDrop(steps)?.name).toBe('Paid')
  })

  test('an area with one missing part has the size of the rest', function fillsRoom() {
    const parts = placeParts(
      [
        {
          name: 'Home',
          parts: [
            { name: 'Rent', amount: 900 },
            { name: 'Power', amount: UNKNOWN },
          ],
        },
        { name: 'Food', amount: 300 },
      ],
      { left: 0, top: 0, width: 300, height: 200 },
    )
    const shares = parts.map(function readShare({ share }) {
      return share
    })

    expect(shares).toEqual([0.75, 0.25])
  })

  test('its ring is empty and its day has no color', function staysEmpty() {
    const walk = { amount: UNKNOWN, label: 'Walk', maximum: 240 }

    expect(readPortion(walk)).toBe(0)
    expect(
      writeSpokenGauge({ title: '0', description: 'Minutes', rings: [walk] }),
    ).toBe('0 Minutes, Walk – / 240')
    expect(pickStep(UNKNOWN, [10, 20, 30, 40])).toBe(0)
  })
})
