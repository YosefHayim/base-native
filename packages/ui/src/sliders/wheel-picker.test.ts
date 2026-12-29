import { describe, expect, test } from 'vitest'

import { pickWheelRest } from './wheel-picker'

const choiceHeight = 10
const choiceCount = 5

function restsOnTheFirstChoiceWhenTheDragHasNotMoved() {
  const restingPlace = pickWheelRest(0, choiceCount, choiceHeight)

  expect(restingPlace).toBe(0)
}

function staysWhenTheDragIsUnderHalfAChoice() {
  const restingPlace = pickWheelRest(4, choiceCount, choiceHeight)

  expect(restingPlace).toBe(0)
}

function restsOnTheNextChoiceWhenTheDragReachesHalf() {
  const restingPlace = pickWheelRest(5, choiceCount, choiceHeight)

  expect(restingPlace).toBe(1)
}

function restsOnTheNextChoiceWhenTheDragCoversOneChoice() {
  const restingPlace = pickWheelRest(10, choiceCount, choiceHeight)

  expect(restingPlace).toBe(1)
}

function restsOnTheLastChoiceWhenTheDragRunsPastTheEnd() {
  const restingPlace = pickWheelRest(80, 4, choiceHeight)

  expect(restingPlace).toBe(3)
}

function restsOnTheFirstChoiceWhenTheDragMovesBackward() {
  const restingPlace = pickWheelRest(-3, choiceCount, choiceHeight)

  expect(restingPlace).toBe(0)
}

function returnsZeroWhenTheColumnHasNoChoices() {
  const restingPlace = pickWheelRest(20, 0, choiceHeight)

  expect(restingPlace).toBe(0)
}

function returnsZeroWhenTheChoiceHeightIsFlat() {
  const restingPlace = pickWheelRest(20, choiceCount, 0)

  expect(restingPlace).toBe(0)
}

function describePickWheelRest() {
  test(
    'rests on the first choice when the drag has not moved',
    restsOnTheFirstChoiceWhenTheDragHasNotMoved,
  )
  test(
    'stays on the first choice when the drag is under half a choice',
    staysWhenTheDragIsUnderHalfAChoice,
  )
  test(
    'rests on the next choice when the drag reaches half a choice',
    restsOnTheNextChoiceWhenTheDragReachesHalf,
  )
  test(
    'rests on the next choice when the drag covers one choice',
    restsOnTheNextChoiceWhenTheDragCoversOneChoice,
  )
  test(
    'rests on the last choice when the drag runs past the end',
    restsOnTheLastChoiceWhenTheDragRunsPastTheEnd,
  )
  test(
    'rests on the first choice when the drag moves backward',
    restsOnTheFirstChoiceWhenTheDragMovesBackward,
  )
  test(
    'returns zero when the column has no choices',
    returnsZeroWhenTheColumnHasNoChoices,
  )
  test(
    'returns zero when the choice height is flat',
    returnsZeroWhenTheChoiceHeightIsFlat,
  )
}

describe('pickWheelRest', describePickWheelRest)
