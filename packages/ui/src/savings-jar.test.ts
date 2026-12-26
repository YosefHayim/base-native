import { expect, test } from 'vitest'

import {
  FLOOR_Y,
  findFallMilliseconds,
  findFilledShare,
  findLandingY,
  findSurfaceY,
  GOAL_Y,
  listMarkAmounts,
} from './savings-jar-level'

test('the jar is as full as the saved part of the goal', function followsValue() {
  expect(findFilledShare(500, 2000)).toBe(0.25)
})

test('more than the goal does not rise above the line', function stopsAtGoal() {
  expect(findFilledShare(2600, 2000)).toBe(1)
  expect(findSurfaceY(1)).toBe(GOAL_Y)
})

test('a debt or a missing goal leaves the jar empty', function staysEmpty() {
  expect(findFilledShare(-40, 2000)).toBe(0)
  expect(findFilledShare(100, 0)).toBe(0)
})

test('an empty jar shows no waves above its floor', function hidesWaves() {
  expect(findSurfaceY(0)).toBeGreaterThan(FLOOR_Y + 5)
})

test('half the goal stands halfway between the floor and the line', function standsHalfway() {
  expect(findSurfaceY(0.5)).toBe((FLOOR_Y + GOAL_Y) / 2)
})

test('the first drop lands on the floor of an empty jar', function landsOnFloor() {
  expect(findLandingY(0)).toBe(FLOOR_Y)
})

test('a drop falls for less time into a fuller jar', function fallsShorter() {
  const fallIntoEmptyJar = findFallMilliseconds(FLOOR_Y)
  const fallIntoFullJar = findFallMilliseconds(GOAL_Y)

  expect(fallIntoFullJar).toBeLessThan(fallIntoEmptyJar)
  expect(fallIntoFullJar).toBeGreaterThan(fallIntoEmptyJar / 2)
})

test('marks stand below the goal, never on it', function leavesGoalFree() {
  expect(listMarkAmounts(500, 2000)).toEqual([500, 1000, 1500])
  expect(listMarkAmounts(700, 2000)).toEqual([700, 1400])
})

test('no marks are drawn for 0, or when there would be too many', function drawsNoMarks() {
  expect(listMarkAmounts(0, 2000)).toEqual([])
  expect(listMarkAmounts(1, 2000)).toEqual([])
})
