import { describe, expect, test } from 'vitest'

import {
  describeBarScale,
  describeLineScale,
  describeSharedScale,
  drawLine,
  matchLineToBars,
  placeBar,
  readAmounts,
} from './bars-with-line-places'
import type { PlotSize } from './chart-scale'

const sales = [
  { label: 'Mon', amount: 1200 },
  { label: 'Tue', amount: 0 },
  { label: 'Wed', amount: 600 },
]

// 100 points of room for the amounts, from -500 to 500.
const size: PlotSize = {
  width: 300,
  height: 100,
  pad: 0,
  floor: -500,
  peak: 500,
}

// The first amount is 1, the second 2, and so on.
function createReadings(labels: readonly string[]) {
  return labels.map(function createReading(label, index) {
    return { label, amount: index + 1 }
  })
}

function measureBar(amount: number) {
  return placeBar({ amount, slot: 0, slotCount: 3, reach: 1, size })
}

describe('which number belongs to which bar', function describeMatching() {
  test('the label decides, not the order', function run() {
    const averageOrders = [
      { label: 'Wed', amount: 30 },
      { label: 'Mon', amount: 40 },
    ]

    expect(matchLineToBars(sales, averageOrders)).toEqual([40, null, 30])
  })

  test('days with the same letter keep their own numbers', function run() {
    const week = createReadings(['M', 'T', 'W', 'T', 'F', 'S', 'S'])
    const firstDays = createReadings(['M', 'T', 'W', 'T'])

    expect(matchLineToBars(week, week)).toEqual([1, 2, 3, 4, 5, 6, 7])
    expect(matchLineToBars(week, firstDays)).toEqual([
      1,
      2,
      3,
      4,
      null,
      null,
      null,
    ])
  })

  test('a gap is better than the number of another day', function run() {
    const week = createReadings(['M', 'T', 'W', 'T', 'F'])
    const withoutTuesday = createReadings(['M', 'W', 'T', 'F'])

    expect(matchLineToBars(week, withoutTuesday)).toEqual([1, null, 2, null, 4])
  })

  test('something that is no number is a gap, not a zero', function run() {
    const brokenSales = [
      { label: 'Mon', amount: Number.NaN },
      { label: 'Tue', amount: 40 },
    ]

    expect(readAmounts(brokenSales)).toEqual([null, 40])
    expect(matchLineToBars(brokenSales, brokenSales)).toEqual([null, 40])
  })

  test('a day without a number leaves a gap in the line', function run() {
    const { path, lonelyDots } = drawLine([0, 100, null, 100, 0], {
      ...size,
      width: 500,
    })

    expect(path).toBe('M 50 50 L 150 40 M 350 40 L 450 50')
    expect(lonelyDots).toEqual([])
  })

  test('a number without neighbors is still shown', function run() {
    const { lonelyDots } = drawLine([null, 100, null], size)

    expect(lonelyDots).toEqual([{ slot: 1, x: 150, y: 40 }])
  })
})

describe('the length of a bar', function describeBars() {
  test('is exactly its share of the scale', function run() {
    expect(measureBar(500)).toMatchObject({ y: 0, height: 50 })
    expect(measureBar(250)).toMatchObject({ y: 25, height: 25 })
    expect(measureBar(0)).toMatchObject({ height: 0 })
  })

  test('goes down from zero for a loss', function run() {
    expect(measureBar(-250)).toMatchObject({ y: 50, height: 25 })
  })
})

describe('honest scales', function describeScales() {
  test('bars always start at zero, a line may start close under it', function run() {
    expect(describeBarScale([900, 1000]).floor).toBe(0)
    expect(describeBarScale([-900, -400]).peak).toBe(0)
    expect(describeLineScale([42, 48]).floor).toBeGreaterThan(0)
  })

  test('one shared scale has room for both', function run() {
    const scale = describeSharedScale([100, 200], [350, null])

    expect(scale.floor).toBe(0)
    expect(scale.peak).toBeGreaterThanOrEqual(350)
  })

  test('only zeros, or no number at all, still have a scale', function run() {
    expect(describeBarScale([0, 0])).toMatchObject({ floor: 0, peak: 1 })
    expect(describeLineScale([0, 0])).toMatchObject({ floor: 0, peak: 1 })
    expect(describeLineScale([null])).toMatchObject({ floor: 0, peak: 1 })
  })
})
