import { expect, test } from 'vitest'

import {
  drawTrail,
  isOnStartSide,
  placeStop,
  readStepState,
  readTrailPoint,
} from './lesson-path-trail'

const WIDTH = 300

test('the first unfinished step is the current one, the rest is locked', function readsStates() {
  const states = [0, 1, 2, 3].map(function readState(index) {
    return readStepState(index, 2)
  })

  expect(states).toEqual(['done', 'done', 'current', 'locked'])
})

test('the trail runs through every stop', function runsThroughStops() {
  for (const index of [0, 1, 5, 9]) {
    expect(readTrailPoint(index, WIDTH)).toEqual(placeStop(index, WIDTH))
  }
})

test('the trail never leaves its width', function staysInside() {
  for (const index of Array.from({ length: 100 }).keys()) {
    const { x } = readTrailPoint(index / 10, WIDTH)

    expect(x).toBeGreaterThan(24)
    expect(x).toBeLessThan(WIDTH - 24)
  }
})

test('the path changes side at every stop, so its words have room', function changesSide() {
  for (const index of Array.from({ length: 20 }).keys()) {
    expect(isOnStartSide(index)).not.toBe(isOnStartSide(index + 1))
  }
})

test('nothing is drawn before the first step is walked', function drawsNothing() {
  expect(drawTrail({ from: 0, to: 0, width: WIDTH })).toBe('')
})
