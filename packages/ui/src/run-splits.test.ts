import { describe, expect, test } from 'vitest'

import {
  cutAtSeconds,
  formatClock,
  measureRun,
  type RunPoint,
  readSplitUnderFinger,
} from './run-splits-route'

const METERS_PER_DEGREE = 111_320

function runNorth(meters: number, seconds: number): RunPoint {
  return { latitude: meters / METERS_PER_DEGREE, longitude: 0, seconds }
}

function measure(points: RunPoint[]) {
  return measureRun({
    points,
    metersPerSplit: 1000,
    width: 300,
    height: 200,
    margin: 10,
  })
}

describe('the kilometres of a run', function describeSplits() {
  test('each kilometre has its own time and the last one is shorter', function cutsSplits() {
    const run = measure([
      runNorth(0, 0),
      runNorth(1000, 300),
      runNorth(2000, 540),
      runNorth(2500, 690),
    ])
    const [first, second, last] = run.splits

    expect(run.splits).toHaveLength(3)
    expect(first?.seconds).toBeCloseTo(300, 3)
    expect(second?.seconds).toBeCloseTo(240, 3)
    expect(last?.meters).toBeCloseTo(500, 3)
  })

  test('the pace of a short last part is told for a whole kilometre', function scalesPace() {
    const run = measure([
      runNorth(0, 0),
      runNorth(1000, 300),
      runNorth(1500, 450),
    ])

    expect(run.splits[1]?.pace).toBeCloseTo(300, 3)
  })

  test('a kilometre that ends between two points is still measured exactly', function findsBoundary() {
    const run = measure([runNorth(0, 0), runNorth(1600, 480)])

    expect(run.splits[0]?.seconds).toBeCloseTo(300, 3)
  })

  test('the fastest and the slowest kilometre are the ends of the colors', function ranksSpeed() {
    const run = measure([
      runNorth(0, 0),
      runNorth(1000, 300),
      runNorth(2000, 540),
    ])

    expect(run.splits[0]?.speed).toBe(0)
    expect(run.splits[1]?.speed).toBe(1)
  })

  test('a watch stopped a few steps late adds no kilometre', function dropsLeftover() {
    const run = measure([runNorth(0, 0), runNorth(1008, 303)])

    expect(run.splits).toHaveLength(1)
  })

  test('a run without a way has no kilometres', function handlesNothing() {
    expect(measure([]).splits).toEqual([])
    expect(measure([runNorth(0, 0), runNorth(0, 60)]).splits).toEqual([])
  })
})

describe('the drawing of a run', function describeDrawing() {
  test('north is up and the route stays inside its margin', function drawsNorthUp() {
    const [start, end] = measure([runNorth(0, 0), runNorth(1000, 300)]).places

    expect(start?.y).toBeCloseTo(190, 3)
    expect(end?.y).toBeCloseTo(10, 3)
  })

  test('a replay is quick where the runner was quick', function replaysTrueSpeed() {
    const places = [
      { x: 0, y: 0, seconds: 0 },
      { x: 10, y: 0, seconds: 100 },
      { x: 20, y: 0, seconds: 110 },
    ]

    expect(cutAtSeconds(places, 50).at(-1)?.x).toBe(5)
    expect(cutAtSeconds(places, 105).at(-1)?.x).toBe(15)
    expect(cutAtSeconds(places, 200)).toHaveLength(3)
  })
})

describe('choosing a kilometre', function describeChoosing() {
  test('a finger beside the bars keeps the nearest one', function staysOnBars() {
    expect(readSplitUnderFinger(-0.2, 8)).toBe(1)
    expect(readSplitUnderFinger(0.5, 8)).toBe(5)
    expect(readSplitUnderFinger(1.4, 8)).toBe(8)
  })

  test('hours appear only when the run was that long', function writesClock() {
    expect(formatClock(312)).toBe('5:12')
    expect(formatClock(4207)).toBe('1:10:07')
    expect(formatClock(59.7)).toBe('1:00')
  })
})
