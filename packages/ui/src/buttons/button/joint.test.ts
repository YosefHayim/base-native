import { describe, expect, test } from 'vitest'
import { design } from '../../design/design/design'
import { readJoinedLook } from './joint'

function roundsOnlyTheOutsideOfARow() {
  const look = readJoinedLook(
    {
      isFirst: true,
      isLast: false,
      orientation: 'horizontal',
      partHeight: 34,
    },
    design,
  )

  expect(look).toEqual({
    borderWidth: 0,
    borderRadius: 0,
    borderTopStartRadius: 7,
    borderBottomStartRadius: 7,
  })
}

function roundsOnlyTheOutsideOfAColumn() {
  const look = readJoinedLook(
    {
      isFirst: false,
      isLast: true,
      orientation: 'vertical',
      partHeight: 34,
    },
    design,
  )

  expect(look).toEqual({
    borderWidth: 0,
    borderRadius: 0,
    borderBottomStartRadius: 7,
    borderBottomEndRadius: 7,
  })
}

function keepsAMiddlePartSquare() {
  const look = readJoinedLook(
    {
      isFirst: false,
      isLast: false,
      orientation: 'horizontal',
      partHeight: 34,
    },
    design,
  )

  expect(look).toEqual({ borderWidth: 0, borderRadius: 0 })
}

function describeReadJoinedLook() {
  test(
    'rounds only the outer corners at the start of a row',
    roundsOnlyTheOutsideOfARow,
  )
  test(
    'rounds only the outer corners at the end of a column',
    roundsOnlyTheOutsideOfAColumn,
  )
  test('keeps a middle part square with no border', keepsAMiddlePartSquare)
}

describe('readJoinedLook', describeReadJoinedLook)
