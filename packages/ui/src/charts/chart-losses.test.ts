import { describe, expect, test } from 'vitest'

import { splitAtGaps } from './chart-curve'
import { describeMoment } from './chart-moment'
import {
  placeBars,
  placeDots,
  placePoints,
  writeLinePath,
  writeStepsPath,
} from './chart-places'
import { describeChartScale } from './chart-range'
import {
  type ChartAxis,
  type ChartSeries,
  type ChartType,
  describeScale,
  type PlotSize,
  readAmountX,
  readAmountY,
  type SeriesAmounts,
} from './chart-scale'

const size: PlotSize = {
  width: 240,
  height: 144,
  pad: 8,
  floor: -100,
  peak: 100,
}
const zeroLine = readAmountY(0, size)

interface BarsToDraw {
  amounts: SeriesAmounts
  type?: ChartType
  axis?: ChartAxis
}

function drawBars({ amounts, type = 'bars', axis = 'vertical' }: BarsToDraw) {
  const moment = describeMoment({ amounts, type, isSmall: false })

  return placeBars({ moment, axis, size, gap: 6 })
}

function nameSeries(name: string, amounts: readonly number[]): ChartSeries {
  const readings = amounts.map(function nameMonth(amount) {
    return { label: 'May', amount }
  })

  return { name, readings }
}

describe('losses', function describeLosses() {
  test('a loss hangs from the zero line, as long as a gain of the same size', function hangsBelow() {
    const [gain, loss] = drawBars({ amounts: [[60, -60]] })

    expect(gain?.y).toBe(readAmountY(60, size))
    expect(loss?.y).toBe(zeroLine)
    expect(loss?.height).toBeCloseTo(gain?.height ?? 0)
  })

  test('sideways, a loss ends at the zero line', function goesBack() {
    const [loss] = drawBars({ amounts: [[-60]], axis: 'horizontal' })
    const end = (loss?.x ?? 0) + (loss?.width ?? 0)

    expect(loss?.x).toBe(readAmountX(-60, size))
    expect(end).toBeCloseTo(readAmountX(0, size))
  })

  test('gains stack up and losses stack down, so none hides another', function stacksApart() {
    const amounts = [[40], [-30], [20], [-10]]
    const [gain, loss, nextGain, nextLoss] = drawBars({
      amounts,
      type: 'stacked',
    })

    expect(gain?.y).toBeCloseTo(readAmountY(40, size))
    expect(loss?.y).toBeCloseTo(zeroLine)
    expect(nextGain?.y).toBeCloseTo(readAmountY(60, size))
    expect(nextLoss?.y).toBeCloseTo(readAmountY(-30, size))
  })

  test('the scale has room for the largest loss, and says zero', function enclosesLosses() {
    const series = [nameSeries('Shop', [120, -45, 80])]
    const scale = describeChartScale(series, 'bars')

    expect(scale.floor).toBeLessThanOrEqual(-45)
    expect(scale.peak).toBeGreaterThanOrEqual(120)
    expect(scale.ticks).toContainEqual({ amount: 0, strength: 1 })
  })

  test('stacked losses need room for their sum', function enclosesStack() {
    const series = [nameSeries('Rent', [-60]), nameSeries('Flour', [-70])]
    const scale = describeChartScale(series, 'stacked')

    expect(scale.floor).toBeLessThanOrEqual(-130)
  })

  test('without a loss the scale starts at zero, as before', function keepsScale() {
    const series = [nameSeries('Loaves', [280, 320])]

    expect(describeChartScale(series, 'bars')).toEqual(describeScale(320))
  })
})

describe('a missing number', function describeMissingNumber() {
  const oneMissing = [40, Number.NaN, 60, 20]

  test('it leaves one gap between the bars', function leavesOneGap() {
    const allBars = drawBars({ amounts: [[40, 50, 60, 20]] })
    const knownBars = drawBars({ amounts: [oneMissing] })
    const [first, , third, fourth] = allBars

    expect(knownBars).toEqual([first, third, fourth])
  })

  test('the rest of its stack is still there', function keepsStack() {
    const bars = drawBars({ amounts: [[Number.NaN], [30]], type: 'stacked' })

    expect(bars).toHaveLength(1)
    expect(bars[0]?.y).toBeCloseTo(readAmountY(30, size))
  })

  test('it has no dot', function hasNoDot() {
    const moment = describeMoment({
      amounts: [oneMissing],
      type: 'dots',
      isSmall: false,
    })
    const dotNames = placeDots({ moment, size, fromEdgeToEdge: false }).map(
      function readName({ name }) {
        return name
      },
    )

    expect(dotNames).toEqual(['0-0', '0-2', '0-3'])
  })

  test('a line stops before it and goes on after it', function splitsLine() {
    const points = placePoints({
      amounts: oneMissing,
      size,
      fromEdgeToEdge: false,
    })
    const [, , third, fourth] = points

    expect(splitAtGaps(points)).toHaveLength(2)
    expect(splitAtGaps(points)[1]).toEqual([third, fourth])
  })

  test('a number alone between two gaps is still a dot of the line', function keepsLonePoint() {
    const [lonePiece] = splitAtGaps([{ x: 20, y: 40 }])

    expect(writeLinePath(lonePiece ?? [])).toBe('M 20 40 L 20 40')
  })

  test('steps stop before it and go on after it', function splitsSteps() {
    const steps = writeStepsPath(oneMissing, size)

    expect(steps).not.toContain('NaN')
    expect(steps.split('M ')).toHaveLength(3)
  })

  test('the scale follows the numbers that are known', function ignoresIt() {
    const series = [nameSeries('Loaves', oneMissing)]
    const knownSeries = [nameSeries('Loaves', [40, 60, 20])]

    for (const type of ['bars', 'stacked', 'line'] as const) {
      expect(describeChartScale(series, type)).toEqual(
        describeChartScale(knownSeries, type),
      )
    }
  })
})
