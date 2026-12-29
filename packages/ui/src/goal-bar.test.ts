import { describe, expect, test } from 'vitest'

import type { PlotSize } from './chart-scale'
import {
  describeGoalMoment,
  type Goal,
  measureGoals,
  placeGoalBar,
  writeGoalShare,
} from './goal-bar-measures'

function measureOne(goal: Omit<Goal, 'name'>) {
  const [measuredGoal] = measureGoals([{ name: 'Sales', ...goal }])

  return measuredGoal
}

function measureBar(share: number, floor: number, peak: number) {
  const size: PlotSize = {
    width: (peak - floor) * 100,
    height: 40,
    pad: 0,
    floor,
    peak,
  }

  return placeGoalBar({ share, top: 0, height: 12, size })
}

describe('how far it is to the goal', function describeDistance() {
  test('counts what is left, or what is over, never both', function run() {
    expect(measureOne({ amount: 750, goal: 1000 })).toMatchObject({
      share: 0.75,
      left: 250,
      over: 0,
    })
    expect(measureOne({ amount: 1300, goal: 1000 })).toMatchObject({
      share: 1.3,
      left: 0,
      over: 300,
    })
    expect(measureOne({ amount: 1000, goal: 1000 })).toMatchObject({
      left: 0,
      over: 0,
    })
  })

  test('a loss is further away than the whole goal', function run() {
    expect(measureOne({ amount: -200, goal: 1000 })).toMatchObject({
      share: -0.2,
      left: 1200,
    })
  })

  test('a goal of zero is no goal yet', function run() {
    expect(measureOne({ amount: 40, goal: 0, earlier: 20 })).toMatchObject({
      share: null,
      earlierShare: null,
    })
  })
})

describe('the length of a bar', function describeBars() {
  test('is exactly the share of the goal', function run() {
    expect(measureBar(0.42, 0, 1)).toMatchObject({ x: 0, width: 42 })
    expect(measureBar(1.3, 0, 1.3)).toMatchObject({ width: 130, isCut: false })
    expect(measureBar(-0.25, -0.25, 1)).toMatchObject({ x: 0, width: 25 })
  })

  test('says so when it is cut, instead of pressing the others flat', function run() {
    const goals = measureGoals([
      { name: 'Visitors', amount: 9000, goal: 1000 },
      { name: 'Sales', amount: 500, goal: 1000 },
    ])
    const { floor, peak } = describeGoalMoment(goals)

    expect(peak).toBe(2)
    expect(measureBar(9, floor, peak)).toMatchObject({
      width: 200,
      isCut: true,
    })
    expect(measureBar(0.5, floor, peak)).toMatchObject({
      width: 50,
      isCut: false,
    })
  })

  test('the plot ends at the goal while nobody passed it', function run() {
    const goals = measureGoals([{ name: 'Sales', amount: 0, goal: 1000 }])

    expect(describeGoalMoment(goals)).toMatchObject({ floor: 0, peak: 1 })
  })
})

describe('shares in words', function describeShares() {
  test('almost the goal is not the goal', function run() {
    expect(writeGoalShare(0.996)).toBe('>99%')
    expect(writeGoalShare(1)).toBe('100%')
    expect(writeGoalShare(1.004)).toBe('>100%')
    expect(writeGoalShare(0.004)).toBe('<1%')
    expect(writeGoalShare(-0.2)).toBe('-20%')
  })
})
