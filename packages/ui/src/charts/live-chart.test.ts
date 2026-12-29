import { describe, expect, test } from 'vitest'

import type { PlotSize } from './chart-scale'
import {
  countLaterPoints,
  findNearestPoint,
  keepCalmScale,
  type LivePoint,
  type LiveRuler,
  listGaps,
  listTilePoints,
  listTiles,
  nameTilePoints,
  pickReadableValue,
  readAmountRange,
  readSlideMilliseconds,
  readStripPlace,
  readUsualGap,
  readValueAt,
  splitAtGaps,
  thinOut,
  writeTilePaths,
} from './live-chart-line'

const ruler: LiveRuler = { plotWidth: 300, span: 60_000, gapAfter: 3000 }
const size: PlotSize = { width: 300, height: 144, pad: 8, floor: 0, peak: 100 }

// Ten values a second, as a heart rate or a machine would send them.
function createPoints(count: number, startTime = 0): LivePoint[] {
  const places = Array.from({ length: count }).keys()

  return Array.from(places, function createPoint(place) {
    return {
      time: startTime + place * 100,
      value: 50 + Math.sin(place / 7) * 30,
    }
  })
}

describe('finding a value', function describeFinding() {
  const points = [
    { time: 1000, value: 10 },
    { time: 2000, value: 20 },
    { time: 9000, value: 90 },
  ]

  test('the closest moment wins', function findsClosest() {
    expect(findNearestPoint(points, 1400)?.value).toBe(10)
    expect(findNearestPoint(points, 1600)?.value).toBe(20)
    expect(findNearestPoint(points, 99_000)?.value).toBe(90)
    expect(findNearestPoint([], 99_000)).toBeNull()
  })

  test('inside a gap there is no value', function findsNothing() {
    expect(readValueAt(points, 1500, ruler)?.value).toBe(10)
    expect(readValueAt(points, 2000, ruler)?.value).toBe(20)
    expect(readValueAt(points, 2100, ruler)).toBeNull()
    expect(readValueAt(points, 5000, ruler)).toBeNull()
  })

  test('long before the first value there is none', function isTooEarly() {
    expect(readValueAt(points, -5000, ruler)).toBeNull()
  })
})

describe('gaps', function describeGaps() {
  const points = [
    { time: 0, value: 1 },
    { time: 1000, value: 2 },
    { time: 9000, value: 3 },
    { time: 9500, value: null },
    { time: 10_000, value: 4 },
  ]

  test('the line stops when the values stop or one is missing', function stopsLine() {
    expect(splitAtGaps(points, 3000)).toEqual([
      [
        { time: 0, value: 1 },
        { time: 1000, value: 2 },
      ],
      [{ time: 9000, value: 3 }],
      [{ time: 10_000, value: 4 }],
    ])
  })

  test('values that come slowly are not all gaps', function learnsPace() {
    const slowPoints = [0, 1000, 2050, 3000].map(function place(time) {
      return { time, value: 5 }
    })

    expect(readUsualGap(slowPoints, 10_000)).toBe(4096)
    expect(readUsualGap(createPoints(50), 10_000)).toBe(512)
    expect(readUsualGap(createPoints(50), 60_000)).toBe(3000)
    expect(readUsualGap([], 60_000)).toBe(3000)
  })

  test('a gap lasts from the last value to the next one', function measuresGap() {
    expect(listGaps(points, 3000)).toEqual([
      { startTime: 1000, endTime: 9000 },
      { startTime: 9000, endTime: 10_000 },
    ])
  })
})

describe('thousands of values', function describeManyValues() {
  test('every column keeps its lowest and its highest value', function keepsEnds() {
    const values = [5, 6, 1, 7, 99, 4, 5]
    const stretch = values.map(function createPoint(value, place) {
      return { time: place, value }
    })

    const keptValues = thinOut(stretch, 100).map(function readValue(point) {
      return point.value
    })

    expect(keptValues).toEqual([5, 1, 99, 5])
  })

  test('few values stay as they are', function keepsAll() {
    const stretch = [
      { time: 0, value: 1 },
      { time: 50, value: 2 },
      { time: 90, value: 3 },
    ]

    expect(thinOut(stretch, 100)).toEqual(stretch)
  })

  test('a new value changes only the last piece of the line', function changesLastPiece() {
    const points = createPoints(5000)
    const laterPoints = [...points, { time: 500_000, value: 50 }]
    const tiles = listTiles(440_000, 499_900, ruler)

    const changedTiles = tiles.filter(function isChanged(tile) {
      const name = nameTilePoints(listTilePoints(points, tile))
      const laterName = nameTilePoints(listTilePoints(laterPoints, tile))

      return name != laterName
    })

    expect(tiles.length).toBeGreaterThan(3)
    expect(changedTiles).toEqual([tiles.at(-1)])
  })

  test('a piece never has more than four places for every column', function limitsPlaces() {
    const points = createPoints(50_000).map(function squeeze({ time, value }) {
      return { time: time / 100, value }
    })
    const [tile] = listTiles(20_000, 20_000, ruler)

    if (tile == null) {
      throw new Error('There is no piece')
    }

    const { line } = writeTilePaths({
      points: listTilePoints(points, tile),
      tile,
      ruler,
      size,
    })

    expect(line.split(' L ').length).toBeLessThan(97 * 4)
  })

  test('two pieces meet at the same height', function meets() {
    const [first, second] = listTiles(0, 25_000, ruler)

    expect(first?.endTime).toBe(second?.startTime)
    expect(second?.startTime).toBe(19_200)
    expect(readStripPlace(19_200, 0, ruler)).toBe(96)
  })
})

describe('the scale', function describeScale() {
  const scale = keepCalmScale(null, { lowest: 42, highest: 78 })

  test('it stays while the line fits', function staysCalm() {
    expect(keepCalmScale(scale, { lowest: 45, highest: 75 })).toBe(scale)
  })

  test('it grows for a value outside', function grows() {
    const grownScale = keepCalmScale(scale, { lowest: 45, highest: 130 })

    expect(grownScale.peak).toBeGreaterThanOrEqual(130)
  })

  test('it comes closer when the line is almost flat', function comesCloser() {
    const closerScale = keepCalmScale(scale, { lowest: 60, highest: 62 })

    expect(closerScale.peak - closerScale.floor).toBeLessThan(10)
  })

  test('only values in the window count', function readsWindow() {
    const points = [
      { time: 0, value: 900 },
      { time: 5000, value: 10 },
      { time: 6000, value: null },
      { time: 7000, value: 30 },
      { time: 9000, value: 700 },
    ]

    expect(readAmountRange({ points, startTime: 5000, endTime: 8000 })).toEqual(
      {
        lowest: 10,
        highest: 30,
      },
    )
    expect(
      readAmountRange({ points, startTime: 6000, endTime: 6500 }),
    ).toBeNull()
  })
})

describe('calm movement', function describeMovement() {
  test('the line slides exactly until the next value', function slidesOn() {
    expect(readSlideMilliseconds(100, 60_000)).toBe(100)
    expect(readSlideMilliseconds(1000, 60_000)).toBe(1000)
  })

  test('after a break it catches up quickly', function catchesUp() {
    expect(readSlideMilliseconds(20_000, 60_000)).toBeLessThan(500)
  })

  test('it jumps when nothing on the screen is left', function jumps() {
    expect(readSlideMilliseconds(90_000, 60_000)).toBe(0)
  })

  test('the big number changes at most twice a second', function holdsNumber() {
    const points = createPoints(28)

    // The last value is at 2.7 seconds, and the half second began at 2.5.
    expect(pickReadableValue(points)?.time).toBe(2500)
    expect(pickReadableValue(points.slice(0, 26))?.time).toBe(2500)
  })

  test('with one value a second it shows every value', function showsEach() {
    const points = [
      { time: 1000, value: 1 },
      { time: 2000, value: 2 },
    ]

    expect(pickReadableValue(points)?.value).toBe(2)
  })

  test('waiting values are counted while the chart stands still', function countsWaiting() {
    const points = createPoints(100)

    expect(countLaterPoints(points, 9000)).toBe(9)
    expect(countLaterPoints(points, 9900)).toBe(0)
  })
})
