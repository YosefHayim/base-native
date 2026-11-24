import { describe, expect, test } from 'vitest'

import { canDropStop } from './gradient-picker-logic'

function returnsFalseWhenOneStopRemains() {
  const oneStop = 1
  const mayDrop = canDropStop(oneStop)

  expect(mayDrop).toBe(false)
}

function returnsFalseWhenTwoStopsRemain() {
  const twoStops = 2
  const mayDrop = canDropStop(twoStops)

  expect(mayDrop).toBe(false)
}

function returnsTrueWhenThreeStopsRemain() {
  const threeStops = 3
  const mayDrop = canDropStop(threeStops)

  expect(mayDrop).toBe(true)
}

function returnsTrueWhenFourStopsRemain() {
  const fourStops = 4
  const mayDrop = canDropStop(fourStops)

  expect(mayDrop).toBe(true)
}

function describeCanDropStop() {
  test(
    'returns false when fewer than two stops remain',
    returnsFalseWhenOneStopRemains,
  )
  test(
    'returns false when two stops remain',
    returnsFalseWhenTwoStopsRemain,
  )
  test(
    'returns true when three stops remain',
    returnsTrueWhenThreeStopsRemain,
  )
  test(
    'returns true when more than three stops remain',
    returnsTrueWhenFourStopsRemain,
  )
}

describe('canDropStop', describeCanDropStop)
