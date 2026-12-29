import { describe, expect, test } from 'vitest'
import { readShares } from '../lists-and-tables/metric-drawing'
import { readBoxSpan as readChartSpan } from './chart'
import { readSlopes, sampleCurve } from './chart-curve'
import { readKeySlot } from './chart-frame'
import { describeEmptyMoment, describeMoment, mixMoments } from './chart-moment'
import {
  placeBars,
  placeBesideLine,
  readBarGrowth,
  readDotGrowth,
} from './chart-places'
import {
  describeScale,
  fadeBeyondPlot,
  mixScales,
  type PlotSize,
  readAmountY,
  readPeak,
  readSlotAt,
} from './chart-scale'
import { readLabelStep } from './chart-window'
import { readBoxSpan as readPieSpan } from './pie-chart'
import { readBoxSpan as readRadarSpan } from './radar-chart'

const widest = 312
const spanReaders = [readChartSpan, readPieSpan, readRadarSpan]
const size: PlotSize = { width: 240, height: 144, pad: 8, peak: 400 }
const zeroLine = readAmountY(0, size)

const amounts = [
  [280, 320, 300, 400],
  [160, 240, 180, 200],
]

const sales = [
  {
    name: 'Loaves',
    readings: [
      { label: '6 Mar', amount: 280 },
      { label: '13 Mar', amount: 320 },
    ],
  },
  {
    name: 'Pastries',
    readings: [
      { label: '6 Mar', amount: 160 },
      { label: '13 Mar', amount: 240 },
    ],
  },
]

function describeType(type: 'line' | 'area' | 'bars' | 'stacked') {
  return describeMoment({ amounts, type, isSmall: false })
}

function drawBars(moment: ReturnType<typeof describeType>) {
  return placeBars({ moment, axis: 'vertical', size, gap: 6 })
}

describe('chart frames', function chartFrames() {
  test('a chart without its own width stops at its widest', function capsWidth() {
    for (const readSpan of spanReaders) {
      expect(readSpan({ padding: 16 }, widest)).toEqual({ maxWidth: widest })
    }
  })

  test('a chart keeps the width the user gave it', function keepsWidth() {
    for (const readSpan of spanReaders) {
      expect(readSpan({ width: 400 }, widest)).toBeNull()
    }
  })
})

describe('the scale', function describeTheScale() {
  test('stacked bars need room for the sum of a place', function sumsStack() {
    expect(readPeak(sales, 'bars')).toBe(320)
    expect(readPeak(sales, 'stacked')).toBe(560)
  })

  test('a very long history has a scale and names too', function measuresLongHistory() {
    const readings = Array.from({ length: 300_000 }, function read(_, place) {
      return { label: '6 Mar', amount: 300_000 - place }
    })
    const labels = readings.map(function readLabel({ label }) {
      return label
    })
    const longLabels = ['Wednesday', ...labels]
    const shownWindow = { first: 0, count: 10 }

    expect(readPeak([{ name: 'Loaves', readings }], 'line')).toBe(300_000)
    expect(
      readLabelStep({ shownWindow, labels: longLabels, plotWidth: 300 }),
    ).toBe(
      readLabelStep({ shownWindow, labels: ['Wednesday'], plotWidth: 300 }),
    )
  })

  test('a chart full of zeros still has a scale', function keepsScale() {
    const quietShop = [
      { name: 'Loaves', readings: [{ label: '6 Mar', amount: 0 }] },
    ]

    expect(readPeak(quietShop, 'bars')).toBe(1)
  })

  test('halfway to a new scale the old numbers fade and the new ones arrive', function mixesScale() {
    const between = mixScales({
      from: describeScale(400),
      to: describeScale(600),
      share: 0.5,
    })

    expect(between.peak).toBe(500)
    expect(between.ticks).toContainEqual({ amount: 0, strength: 1 })
    expect(between.ticks).toContainEqual({ amount: 400, strength: 0.5 })
    expect(between.ticks).toContainEqual({ amount: 600, strength: 0.5 })
  })

  test('a number that left the plot cannot be seen', function hidesFarNumbers() {
    expect(fadeBeyondPlot({ amount: 400, strength: 1 }, size)).toBe(1)
    expect(fadeBeyondPlot({ amount: 600, strength: 1 }, size)).toBe(0)
  })
})

describe('the movement of the shape', function describeMovement() {
  test('bars start on the zero line and end on their true amount', function growsBars() {
    const target = describeType('bars')
    const from = describeEmptyMoment(target)
    const [firstBar] = drawBars(mixMoments({ from, to: target, share: 0 }))
    const [grownBar] = drawBars(mixMoments({ from, to: target, share: 1 }))

    expect(firstBar?.height).toBe(0)
    expect(firstBar?.y).toBe(zeroLine)
    expect(grownBar?.y).toBe(readAmountY(280, size))
  })

  test('the first bar is ahead of the last one, and both arrive', function staggersBars() {
    const first = readBarGrowth({ reach: 0.4, slot: 0, slotCount: 4 })
    const last = readBarGrowth({ reach: 0.4, slot: 3, slotCount: 4 })

    expect(first).toBeGreaterThan(last)
    expect(readBarGrowth({ reach: 1, slot: 3, slotCount: 4 })).toBe(1)
  })

  test('from beside each other to stacked the same bars travel', function stacksBars() {
    const from = describeType('bars')
    const to = describeType('stacked')
    const beside = drawBars(from)
    const halfway = drawBars(mixMoments({ from, to, share: 0.5 }))
    const stacked = drawBars(to)

    expect(halfway).toHaveLength(beside.length)

    for (const [index, bar] of halfway.entries()) {
      const startPlace = beside[index]?.x ?? 0
      const endPlace = stacked[index]?.x ?? 0

      expect(bar.x).toBeCloseTo((startPlace + endPlace) / 2)
    }

    const loaves = stacked[0]
    const pastries = stacked[4]

    expect(pastries?.x).toBe(loaves?.x)
    expect((pastries?.y ?? 0) + (pastries?.height ?? 0)).toBeCloseTo(
      loaves?.y ?? 0,
    )
  })

  test('a line that becomes an area stays where it is', function keepsLine() {
    const between = mixMoments({
      from: describeType('line'),
      to: describeType('area'),
      share: 0.5,
    })

    expect(between.parts.line).toEqual({ reach: 1, strength: 1 })
    expect(between.parts.area).toEqual({ reach: 0.5, strength: 1 })
  })

  test('a press during a change goes on from what is on the screen', function goesOn() {
    const onScreen = mixMoments({
      from: describeType('line'),
      to: describeType('bars'),
      share: 0.4,
    })
    const nextFrame = mixMoments({
      from: onScreen,
      to: describeType('line'),
      share: 0,
    })

    expect(nextFrame.parts).toEqual(onScreen.parts)
  })

  test('bars that are chosen while the period still changes are as many as the new period', function keepsBarCount() {
    const week = describeMoment({
      amounts: [[1, 2, 3, 4, 5, 6, 7]],
      type: 'line',
      isSmall: true,
    })
    const month = { ...week, amounts: [[4, 3, 2, 1]] }

    const lineOnTheWay = mixMoments({ from: week, to: month, share: 0.4 })
    const barsOnTheWay = mixMoments({
      from: lineOnTheWay,
      to: describeMoment({
        amounts: month.amounts,
        type: 'bars',
        isSmall: true,
      }),
      share: 0.3,
    })

    expect(barsOnTheWay.amounts[0]).toHaveLength(4)
  })

  test('stacked bars do not fall apart while they leave', function keepsStack() {
    const between = mixMoments({
      from: describeType('stacked'),
      to: describeType('line'),
      share: 0.5,
    })

    expect(between.stacking).toBe(1)
  })

  test('a dot waits for the line, and is there at the end', function dotsFollow() {
    expect(readDotGrowth(0.5, 0.6)).toBe(0)
    expect(readDotGrowth(1, 0.98)).toBe(1)
  })
})

describe('reading a value', function describeReading() {
  test('a finger between two places reads the nearest one', function findsSlot() {
    expect(readSlotAt(70, 240, 4)).toBe(1)
    expect(readSlotAt(-5, 240, 4)).toBe(0)
    expect(readSlotAt(400, 240, 4)).toBe(3)
  })

  test('the arrows walk along the chart and stop at its ends', function walks() {
    const step = { slot: 2, slotCount: 4, isRightToLeft: false }

    expect(readKeySlot('ArrowRight', step)).toBe(3)
    expect(readKeySlot('ArrowRight', { ...step, slot: 3 })).toBe(3)
    expect(readKeySlot('ArrowRight', { ...step, isRightToLeft: true })).toBe(1)
    expect(readKeySlot('Home', step)).toBe(0)
    expect(readKeySlot('Tab', step)).toBeNull()
  })

  test('the label moves to the other side before it leaves the card', function staysInside() {
    expect(placeBesideLine({ line: 30, length: 90, room: 240 })).toBe(38)
    expect(placeBesideLine({ line: 210, length: 90, room: 240 })).toBe(112)
  })
})

describe('the rounded line of a metric', function describeCurve() {
  test('it goes through every true amount', function hitsAmounts() {
    expect(sampleCurve([10, 40, 20], 5)[0]).toBe(10)
    expect(sampleCurve([10, 40, 20], 5)[2]).toBe(40)
    expect(sampleCurve([10, 40, 20], 5)[4]).toBe(20)
  })

  test('it never rises above the highest amount', function staysBelowPeak() {
    expect(readSlopes([10, 40, 20])[1]).toBe(0)
    expect(Math.max(...sampleCurve([10, 40, 38, 5], 49))).toBeLessThanOrEqual(
      40,
    )
  })

  test('a week becomes a month without a break', function morphs() {
    const from = describeMoment({
      amounts: [[0, 0.5, 1]],
      type: 'line',
      isSmall: true,
    })
    const to = describeMoment({
      amounts: [[1, 0.6, 0.2, 0]],
      type: 'line',
      isSmall: true,
    })
    const [firstFrame = []] = mixMoments({ from, to, share: 0 }).amounts
    const [lastFrame = []] = mixMoments({ from, to, share: 1 }).amounts

    expect([firstFrame.at(0), firstFrame.at(-1)]).toEqual([0, 1])
    expect([lastFrame.at(0), lastFrame.at(-1)]).toEqual([1, 0])
  })

  test('the lowest bar can still be seen', function keepsLowestBar() {
    expect(readShares([30, 60], 'bars')).toEqual([0.2, 1])
    expect(readShares([30, 60], 'line')).toEqual([0, 1])
    expect(readShares([30, 30], 'line')).toEqual([0.5, 0.5])
  })
})
