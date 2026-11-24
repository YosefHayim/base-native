import { describe, expect, test } from 'vitest'

import { readRadarPoint } from './radar-chart-logic'

function staysOnTheUpSpokeWhenThePortionIsFull() {
  const center = 40
  const radius = 10

  const point = readRadarPoint({
    center,
    radius,
    index: 0,
    count: 4,
    portion: 1,
  })

  expect(point.x).toBe(center)
  expect(point.y).toBe(center - radius)
}

function staysAtTheCenterWhenThePortionIsEmpty() {
  const center = 40
  const radius = 10

  const point = readRadarPoint({
    center,
    radius,
    index: 0,
    count: 4,
    portion: 0,
  })

  expect(point.x).toBe(center)
  expect(point.y).toBe(center)
}

function landsOnTheRightSpokeForTheNextIndex() {
  const center = 40
  const radius = 10

  const point = readRadarPoint({
    center,
    radius,
    index: 1,
    count: 4,
    portion: 1,
  })

  expect(point.x).toBeCloseTo(center + radius)
  expect(point.y).toBeCloseTo(center)
}

function describeReadRadarPoint() {
  test(
    'keeps the first full spoke straight up from the center',
    staysOnTheUpSpokeWhenThePortionIsFull,
  )
  test(
    'keeps x and y on the center when the portion is 0',
    staysAtTheCenterWhenThePortionIsEmpty,
  )
  test(
    'puts the next full spoke to the right',
    landsOnTheRightSpokeForTheNextIndex,
  )
}

describe('readRadarPoint', describeReadRadarPoint)
