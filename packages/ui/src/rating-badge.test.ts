import { expect, test } from 'vitest'

import {
  BRANCH_HEIGHT,
  BRANCH_WIDTH,
  listLeaves,
  readLeafLight,
} from './rating-badge-leaves'

function countLitLeaves(rating: number) {
  const lights = listLeaves().map(function readLight(_leaf, leafNumber) {
    return readLeafLight(rating, leafNumber)
  })

  return lights.reduce(function add(sum, light) {
    return sum + light
  }, 0)
}

test('every star lights two leaves of a branch', function lightsTwoPerStar() {
  expect(countLitLeaves(0)).toBe(0)
  expect(countLitLeaves(3)).toBe(6)
  expect(countLitLeaves(3.5)).toBe(7)
  expect(countLitLeaves(5)).toBe(10)
})

test('a part of a star lights a part of a leaf', function lightsAPart() {
  expect(readLeafLight(4.8, 8)).toBe(1)
  expect(readLeafLight(4.8, 9)).toBeCloseTo(0.6)
})

test('a rating outside of 0 to 5 lights no more leaves than there are', function staysInRange() {
  expect(countLitLeaves(-2)).toBe(0)
  expect(countLitLeaves(9)).toBe(10)
})

test('the branch climbs, and every leaf grows inside its picture', function climbs() {
  const leaves = listLeaves()
  const heights = leaves.map(function readHeight({ y }) {
    return y
  })
  const fromBottomToTop = heights.toSorted(function lowestFirst(one, other) {
    return other - one
  })

  expect(heights).toEqual(fromBottomToTop)

  for (const { x, y } of leaves) {
    expect(x).toBeGreaterThan(0)
    expect(x).toBeLessThan(BRANCH_WIDTH)
    expect(y).toBeGreaterThan(0)
    expect(y).toBeLessThan(BRANCH_HEIGHT)
  }
})
