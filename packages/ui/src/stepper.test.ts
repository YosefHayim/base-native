import { describe, expect, test } from 'vitest'

import { clampStepperAmount } from './stepper'

function returnsTheLeastAmountWhenBelowIt() {
  const amount = clampStepperAmount(-2, 0, 10, 1)

  expect(amount).toBe(0)
}

function returnsTheMostAmountWhenAboveIt() {
  const amount = clampStepperAmount(15, 0, 10, 1)

  expect(amount).toBe(10)
}

function snapsToTheAmountStep() {
  const amount = clampStepperAmount(42, 0, 100, 10)

  expect(amount).toBe(40)
}

function keepsAnAmountOnTheStep() {
  const amount = clampStepperAmount(40, 0, 100, 10)

  expect(amount).toBe(40)
}

function keepsTheAmountWhenTheStepIsFlat() {
  const amount = clampStepperAmount(4, 0, 10, 0)

  expect(amount).toBe(4)
}

function returnsTheMostAmountWhenAStepWouldPassIt() {
  const amount = clampStepperAmount(10, 0, 10, 6)

  expect(amount).toBe(10)
}

function roundsADecimalStep() {
  const amount = clampStepperAmount(0.3, 0, 1, 0.1)

  expect(amount).toBe(0.3)
}

function returnsTheLeastAmountWhenTheNumberIsNotFinite() {
  const amount = clampStepperAmount(Number.NaN, 0, 10, 1)

  expect(amount).toBe(0)
}

function rejectsAFlippedRange() {
  function readFlippedRange() {
    clampStepperAmount(1, 10, 0, 1)
  }

  expect(readFlippedRange).toThrow(
    'Stepper least amount is above the most amount.',
  )
}

function rejectsANegativeStep() {
  function readNegativeStep() {
    clampStepperAmount(1, 0, 10, -1)
  }

  expect(readNegativeStep).toThrow('Stepper amount step is below zero.')
}

function describeClampStepperAmount() {
  test(
    'returns the least amount when the number is below it',
    returnsTheLeastAmountWhenBelowIt,
  )
  test(
    'returns the most amount when the number is above it',
    returnsTheMostAmountWhenAboveIt,
  )
  test('snaps to the amount step', snapsToTheAmountStep)
  test('keeps an amount that is already on the step', keepsAnAmountOnTheStep)
  test(
    'keeps the amount when the step is flat',
    keepsTheAmountWhenTheStepIsFlat,
  )
  test(
    'returns the most amount when a step would pass it',
    returnsTheMostAmountWhenAStepWouldPassIt,
  )
  test('rounds a decimal step without leftover precision', roundsADecimalStep)
  test(
    'returns the least amount when the number is not finite',
    returnsTheLeastAmountWhenTheNumberIsNotFinite,
  )
  test('rejects a flipped range', rejectsAFlippedRange)
  test('rejects a negative step', rejectsANegativeStep)
}

describe('clampStepperAmount', describeClampStepperAmount)

test('the stepper stops at the highest number', function reachesTheHighest() {
  const amount = clampStepperAmount(10, 0, 10, 3)

  expect(amount).toBe(10)
})

test('steps that start on a half stay on the half', function keepsTheHalf() {
  const amount = clampStepperAmount(1.5, 0.5, 10, 1)

  expect(amount).toBe(1.5)
})
