import { describe, expect, test } from 'vitest'

import { readSliceAngles } from './pie-chart-logic'

function splitsOneOneTwoFromTheTop() {
  const amounts = [1, 1, 2]

  const turns = readSliceAngles(amounts)

  expect(turns).toEqual([
    { startDegrees: 0, endDegrees: 90 },
    { startDegrees: 90, endDegrees: 180 },
    { startDegrees: 180, endDegrees: 360 },
  ])
}

function returnsNothingWhenTheTotalIsZero() {
  const zeros = [0, 0]
  const none: number[] = []

  const zeroTurns = readSliceAngles(zeros)
  const emptyTurns = readSliceAngles(none)

  expect(zeroTurns).toEqual([])
  expect(emptyTurns).toEqual([])
}

function describeReadSliceAngles() {
  test('splits 1, 1, and 2 from the top', splitsOneOneTwoFromTheTop)
  test(
    'returns an empty list when the total is zero',
    returnsNothingWhenTheTotalIsZero,
  )
}

describe('readSliceAngles', describeReadSliceAngles)
