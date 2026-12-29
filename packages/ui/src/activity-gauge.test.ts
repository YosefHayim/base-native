import { describe, expect, test } from 'vitest'

import {
  readInnerWidth,
  readPortion,
  readRingRadius,
  writeRingDash,
  writeSpokenGauge,
} from './activity-gauge-rules'

const walk = { amount: 180, label: 'Walk', maximum: 240 }

describe('a ring', function describeRing() {
  test('is full when its maximum is reached, and never runs over it', function staysFull() {
    expect(readPortion(walk)).toBe(0.75)
    expect(readPortion({ ...walk, amount: 240 })).toBe(1)
    expect(readPortion({ ...walk, amount: 900 })).toBe(1)
  })

  test('without a maximum is empty', function isEmpty() {
    expect(readPortion({ ...walk, maximum: 0 })).toBe(0)
  })

  test('leaves a quarter free for the names, also when it is full', function leavesRoom() {
    const wayAround = 2 * Math.PI * 100
    const [drawnLength] = writeRingDash(100, 1).split(' ')

    expect(Number(drawnLength)).toBeCloseTo(wayAround * 0.75)
  })

  test('that finds no room is left out instead of turning inside out', function hasNoRadius() {
    const space = { side: 100, stroke: 8, pitch: 16, ringCount: 6 }

    expect(readRingRadius(5, space)).toBe(0)
    expect(readInnerWidth(space)).toBe(0)
  })
})

test('a screen reader hears every ring with its amount', function saysEverything() {
  const spokenGauge = writeSpokenGauge({
    title: '248',
    description: 'Minutes moved',
    rings: [walk, { amount: 42, label: 'Ride', maximum: 60 }],
  })

  expect(spokenGauge).toBe('248 Minutes moved, Walk 180 / 240, Ride 42 / 60')
})
