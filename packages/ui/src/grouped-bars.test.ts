import { describe, expect, test } from 'vitest'

import { type PlotSize, readAmountY } from './chart-scale'
import {
  describeBarsScale,
  hasRoomForNames,
  listStackSums,
  mixBarsMoments,
  placeGroupedBars,
  readBarsRange,
} from './grouped-bars-places'
import {
  keepSpan,
  moveSpan,
  pickGrabbedPart,
  readKeyMove,
  roundSpan,
} from './grouped-bars-span'

const amounts = [
  [-2400, 1800, 3200],
  [700, -1500, 900],
]
const allMonths = { first: 0, count: 3 }

const size: PlotSize = {
  width: 240,
  height: 144,
  pad: 8,
  floor: -5000,
  peak: 5000,
}
const zeroLine = readAmountY(0, size)

function drawBars(stacking: number, growth = 1) {
  return placeGroupedBars({
    moment: { amounts, stacking, growth, naming: 0 },
    shownWindow: allMonths,
    size,
    gap: 6,
  })
}

describe('the scale of the bars', function describeScale() {
  test('it follows only what is shown', function followsWindow() {
    const middleMonth = { first: 1, count: 1 }

    expect(
      readBarsRange({ amounts, shownWindow: middleMonth, isStacked: false }),
    ).toEqual({ lowest: -1500, highest: 1800 })
  })

  test('stacked gains and losses need their own room', function sumsBothWays() {
    expect(
      readBarsRange({ amounts, shownWindow: allMonths, isStacked: true }),
    ).toEqual({ lowest: -2400, highest: 4100 })
  })

  test('bars always start from zero, and nothing but zeros has a scale', function keepsZero() {
    expect(describeBarsScale({ lowest: 0, highest: 710 }, false).floor).toBe(0)
    expect(describeBarsScale({ lowest: 0, highest: 0 }, false)).toMatchObject({
      floor: 0,
      peak: 1,
    })
  })
})

describe('the bars', function describeBars() {
  test('a loss hangs below the line of zero, a gain stands on it', function hangsLoss() {
    const [loss, gain] = drawBars(0)

    expect(loss?.y).toBeCloseTo(zeroLine)
    expect((gain?.y ?? 0) + (gain?.height ?? 0)).toBeCloseTo(zeroLine)
  })

  test('stacked, a loss does not eat the gain of the same month', function stacksApart() {
    const [loss, , , gain, laterLoss] = drawBars(1)

    expect(gain?.x).toBeCloseTo(loss?.x ?? 0)
    expect((gain?.y ?? 0) + (gain?.height ?? 0)).toBeCloseTo(zeroLine)
    expect(loss?.y).toBeCloseTo(zeroLine)
    expect(laterLoss?.y).toBeCloseTo(zeroLine)
  })

  test('a stack of gains and losses says both sums, never only the difference', function saysBothSums() {
    expect(listStackSums([[100], [-80]], 0)).toEqual([
      { side: 'above', amount: 100 },
      { side: 'below', amount: -80 },
    ])
  })

  test('a stack with one side has one number, also when it is empty', function saysOneSum() {
    expect(listStackSums([[30], [12]], 0)).toEqual([
      { side: 'above', amount: 42 },
    ])
    expect(listStackSums([[-30], [-12]], 0)).toEqual([
      { side: 'below', amount: -42 },
    ])
    expect(listStackSums([[0], [0]], 0)).toEqual([{ side: 'above', amount: 0 }])
  })

  test('a very long list still has its scale', function scalesLongList() {
    const longAmounts = [new Array<number>(300_000).fill(7)]
    const shownWindow = { first: 0, count: 300_000 }

    expect(
      readBarsRange({ amounts: longAmounts, shownWindow, isStacked: false }),
    ).toEqual({ lowest: 0, highest: 7 })
  })

  test('they grow from zero to their true amount', function growsBars() {
    expect(drawBars(0, 0)[0]?.height).toBe(0)
    expect(drawBars(0)[2]?.y).toBeCloseTo(readAmountY(3200, size))
  })

  test('other amounts travel from the old to the new', function movesAmounts() {
    const from = { amounts: [[10, 20]], stacking: 0, growth: 1, naming: 0 }
    const to = { ...from, amounts: [[30, 20, 8]] }

    expect(mixBarsMoments({ from, to, share: 0.5 }).amounts).toEqual([
      [20, 20, 4],
    ])
  })

  test('numbers stand on the bars only when they fit', function namesBars() {
    const request = {
      shownWindow: { first: 0, count: 4 },
      plotWidth: 264,
      gap: 6,
      isStacked: true,
      seriesCount: 2,
      longestAmount: '1,250',
    }

    expect(hasRoomForNames(request)).toBe(true)
    expect(hasRoomForNames({ ...request, isStacked: false })).toBe(false)
    expect(
      hasRoomForNames({ ...request, shownWindow: { first: 0, count: 12 } }),
    ).toBe(false)
  })
})

describe('choosing the shown part', function describeSpan() {
  const span = { first: 3, last: 6 }
  const move = { span, slotCount: 10 }

  test('pulling an end zooms, and at least one place stays', function zooms() {
    expect(moveSpan({ ...move, part: 'first', moved: -2 })).toEqual({
      first: 1,
      last: 6,
    })
    expect(moveSpan({ ...move, part: 'first', moved: 9 })).toEqual({
      first: 6,
      last: 6,
    })
  })

  test('carried along, the part keeps its length at the ends', function keepsLength() {
    expect(moveSpan({ ...move, part: 'both', moved: 8 })).toEqual({
      first: 6,
      last: 9,
    })
    expect(moveSpan({ ...move, part: 'both', moved: -8 })).toEqual({
      first: 0,
      last: 3,
    })
  })

  test('between two places it goes to the nearest one', function snaps() {
    expect(roundSpan({ first: 2.6, last: 6.4 })).toEqual({ first: 3, last: 6 })
  })

  test('a part from longer data still fits shorter data', function keepsInside() {
    expect(keepSpan({ first: 14, last: 21 }, 4)).toEqual({ first: 3, last: 3 })
    expect(keepSpan(undefined, 4)).toEqual({ first: 0, last: 3 })
  })

  test('a finger near an end takes the end, in the middle the whole part', function grabs() {
    const edges = { startEdge: 100, endEdge: 160 }

    expect(pickGrabbedPart({ ...edges, touched: 84 })).toBe('first')
    expect(pickGrabbedPart({ ...edges, touched: 172 })).toBe('last')
    expect(pickGrabbedPart({ ...edges, touched: 130 })).toBe('both')
    expect(pickGrabbedPart({ ...edges, touched: 20 })).toBe('both')
  })

  test('from right to left the arrows follow the eye', function mirrorsArrows() {
    expect(readKeyMove('ArrowRight', false)).toBe(1)
    expect(readKeyMove('ArrowRight', true)).toBe(-1)
    expect(readKeyMove('Tab', false)).toBeNull()
  })
})
