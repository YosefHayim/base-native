import { describe, expect, test } from 'vitest'

import {
  growBloom,
  growLeaf,
  measureDroop,
  measureGrowth,
  measureHeight,
  pickStage,
} from './habit-garden-growth'
import { pickPlantDesign, pickPlantKind } from './habit-garden-plants'

const poppy = pickPlantDesign('poppy')
const daysToFlower = 12

function growPoppy(days: number) {
  return { plantDesign: poppy, growth: measureGrowth(days, daysToFlower) }
}

function countOpenFlowers(days: number) {
  const plant = growPoppy(days)
  const openBlooms = poppy.blooms.filter(function isOpen(bloom) {
    return growBloom(bloom, plant).openShare == 1
  })

  return openBlooms.length
}

function listStages(days: readonly number[]) {
  return days.map(function pickStageAfter(dayCount) {
    return pickStage(measureGrowth(dayCount, daysToFlower))
  })
}

function growsThroughEveryStage() {
  expect(listStages([0, 1, 4, 8, 11, 12, 90])).toEqual([
    'seed',
    'sprout',
    'leaf',
    'bud',
    'bud',
    'flower',
    'flower',
  ])
}

function growsWithEveryDay() {
  for (const days of [0, 3, 7, 11, 12, 18, 23]) {
    const heightToday = measureHeight(growPoppy(days))
    const heightTomorrow = measureHeight(growPoppy(days + 1))

    expect(heightTomorrow).toBeGreaterThan(heightToday)
  }
}

function opensFlowersInTurn() {
  expect(countOpenFlowers(11)).toBe(0)
  expect(countOpenFlowers(12)).toBe(1)
  expect(countOpenFlowers(18)).toBe(2)
  expect(countOpenFlowers(24)).toBe(3)
}

function stopsWhenFullyGrown() {
  expect(growPoppy(200)).toEqual(growPoppy(24))
}

function staysASeedWithImpossibleDays() {
  expect(measureGrowth(-3, daysToFlower)).toBe(0)
  expect(measureGrowth(1, 0)).toBe(1)
}

function droopsOneLeafADay() {
  const leafCount = poppy.leaves.length

  function countDrooped(missedDays: number) {
    const drooped = poppy.leaves.filter(function isDrooped(_leaf, leafIndex) {
      return measureDroop(missedDays, leafIndex, leafCount) == 1
    })

    return drooped.length
  }

  expect(countDrooped(0)).toBe(0)
  expect(countDrooped(1)).toBe(1)
  expect(countDrooped(3)).toBe(3)
  expect(countDrooped(40)).toBe(leafCount)
}

function keepsDroopedLeavesOnTheGround() {
  const plant = growPoppy(24)

  for (const leaf of poppy.leaves) {
    const { length, degrees, y } = growLeaf(leaf, plant, 1)
    const tipDrop = length * Math.sin((degrees * Math.PI) / 180)

    expect(degrees).toBeGreaterThan(leaf.degrees)
    expect(y + tipDrop).toBeLessThanOrEqual(0)
  }
}

function takesTurnsWithPlants() {
  const kinds = [0, 1, 2, 3, 4].map(pickPlantKind)

  expect(kinds).toEqual(['poppy', 'bellflower', 'daisy', 'tulip', 'poppy'])
}

describe('habit garden', function describeHabitGarden() {
  test('goes from seed to flower as days are kept', growsThroughEveryStage)
  test('every kept day makes the plant higher', growsWithEveryDay)
  test('opens the first flower on its day, the rest later', opensFlowersInTurn)
  test('stops growing at twice the days to flower', stopsWhenFullyGrown)
  test('copes with days that cannot be', staysASeedWithImpossibleDays)
  test('one more leaf droops for each missed day', droopsOneLeafADay)
  test('a drooped leaf stays above the ground', keepsDroopedLeavesOnTheGround)
  test('plants of four kinds take turns', takesTurnsWithPlants)
})
