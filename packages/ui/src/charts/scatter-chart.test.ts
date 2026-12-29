import { describe, expect, test } from 'vitest'

import {
  cutTrend,
  describeScatterScales,
  findNearestMark,
  findTrend,
  placeScatterPoints,
  readBubbleRadius,
  readMarkForm,
  type ScatterGroup,
  sortForReading,
} from './scatter-chart-points'

const homes: readonly ScatterGroup[] = [
  {
    name: 'Old town',
    points: [
      { x: 40, y: 200, size: 9 },
      { x: 80, y: 400, size: 100 },
    ],
  },
  { name: 'Harbour', points: [{ x: 60, y: 300, size: 25 }] },
]

const scales = describeScatterScales(homes)

const marks = placeScatterPoints({
  groups: homes,
  scales,
  plotWidth: 300,
  plotHeight: 200,
})

describe('marks', function describeMarks() {
  test('eight groups have eight different shapes', function hasShapes() {
    const groupIndexes = Array.from({ length: 8 }).keys()
    const forms = Array.from(groupIndexes, function writeForm(groupIndex) {
      const { shape, isHollow } = readMarkForm(groupIndex)

      return `${shape} ${isHollow}`
    })

    expect(new Set(forms).size).toBe(8)
  })

  test('twice the amount has twice the area', function growsByArea() {
    const half = readBubbleRadius(50, 100)
    const whole = readBubbleRadius(100, 100)

    expect((whole * whole) / (half * half)).toBeCloseTo(2)
  })

  test('a point without an amount is a plain dot', function drawsDot() {
    expect(readBubbleRadius(undefined, 100)).toBe(readBubbleRadius(3, 0))
  })

  test('every bubble lies inside the plot as a whole', function fitsInside() {
    for (const { x, y, radius } of marks) {
      expect(x - radius).toBeGreaterThan(0)
      expect(x + radius).toBeLessThan(300)
      expect(y - radius).toBeGreaterThan(0)
      expect(y + radius).toBeLessThan(200)
    }
  })

  test('a small bubble lies on top of a large one', function sortsBubbles() {
    const sizes = marks.map(function readSize({ point }) {
      return point.size
    })

    expect(sizes).toEqual([100, 25, 9])
  })
})

describe('touching', function describeTouching() {
  const large = { point: { x: 1, y: 1 }, groupIndex: 0, x: 100, y: 100 }
  const small = { point: { x: 2, y: 2 }, groupIndex: 0, x: 110, y: 100 }
  const overlapping = [
    { ...large, radius: 30 },
    { ...small, radius: 6 },
  ]

  test('the nearest point answers, also beside it', function findsNearest() {
    expect(findNearestMark(overlapping, { x: 150, y: 100 })?.x).toBe(100)
    expect(findNearestMark(overlapping, { x: 80, y: 100 })?.x).toBe(100)
  })

  test('where two bubbles overlap the closer center wins', function findsInner() {
    expect(findNearestMark(overlapping, { x: 109, y: 100 })?.x).toBe(110)
  })

  test('far away from every point nothing answers', function findsNothing() {
    expect(findNearestMark(overlapping, { x: 250, y: 100 })).toBeNull()
  })

  test('the arrow keys go from left to right', function readsAcross() {
    const places = sortForReading(marks).map(function readX({ point }) {
      return point.x
    })

    expect(places).toEqual([40, 60, 80])
  })
})

describe('the trend', function describeTrend() {
  test('points on a line give that line', function findsLine() {
    const trend = findTrend([
      { x: 0, y: 1 },
      { x: 1, y: 3 },
      { x: 2, y: 5 },
    ])

    expect(trend).toEqual({ slope: 2, start: 1 })
  })

  test('one point or points above each other have none', function hasNone() {
    expect(findTrend([{ x: 1, y: 1 }])).toBeNull()
    expect(
      findTrend([
        { x: 1, y: 1 },
        { x: 1, y: 9 },
      ]),
    ).toBeNull()
  })

  test('it never runs outside the plot', function staysInside() {
    const steepTrend = { slope: 100, start: -5700 }
    const cut = cutTrend({ trend: steepTrend, scales })

    expect(cut?.start.y).toBeCloseTo(scales.up.floor)
    expect(cut?.end.y).toBeCloseTo(scales.up.peak)
    expect(cut?.start.x).toBeGreaterThan(scales.across.floor)
    expect(cut?.end.x).toBeLessThan(scales.across.peak)
  })
})
