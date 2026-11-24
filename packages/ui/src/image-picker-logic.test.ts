import { describe, expect, test } from 'vitest'

import { nextQuarterTurn } from './image-picker-logic'

function turnsZeroIntoNinety() {
  const degrees = 0

  const turned = nextQuarterTurn(degrees)

  expect(turned).toBe(90)
}

function turnsNinetyIntoOneEighty() {
  const degrees = 90

  const turned = nextQuarterTurn(degrees)

  expect(turned).toBe(180)
}

function turnsOneEightyIntoTwoSeventy() {
  const degrees = 180

  const turned = nextQuarterTurn(degrees)

  expect(turned).toBe(270)
}

function turnsTwoSeventyIntoZero() {
  const degrees = 270

  const turned = nextQuarterTurn(degrees)

  expect(turned).toBe(0)
}

function describeNextQuarterTurn() {
  test('turns 0 into 90', turnsZeroIntoNinety)
  test('turns 90 into 180', turnsNinetyIntoOneEighty)
  test('turns 180 into 270', turnsOneEightyIntoTwoSeventy)
  test('turns 270 into 0', turnsTwoSeventyIntoZero)
}

describe('nextQuarterTurn', describeNextQuarterTurn)
