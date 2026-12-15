import { describe, expect, test } from 'vitest'

import { pickSwipeRest } from './swipe-action'

function staysOpenOnTheLeadingSide() {
  const rest = pickSwipeRest({
    offset: 51,
    leadingWidth: 100,
    trailingWidth: 80,
    openFraction: 0.5,
  })

  expect(rest).toBe('leading')
}

function staysOpenOnTheTrailingSide() {
  const rest = pickSwipeRest({
    offset: -41,
    leadingWidth: 100,
    trailingWidth: 80,
    openFraction: 0.5,
  })

  expect(rest).toBe('trailing')
}

function snapsShutWhenTheDragLandsOnTheThreshold() {
  const rest = pickSwipeRest({
    offset: 50,
    leadingWidth: 100,
    trailingWidth: 80,
    openFraction: 0.5,
  })

  expect(rest).toBe('shut')
}

function snapsShutWhenTheDragIsShorter() {
  const rest = pickSwipeRest({
    offset: -10,
    leadingWidth: 100,
    trailingWidth: 80,
    openFraction: 0.5,
  })

  expect(rest).toBe('shut')
}

function snapsShutWhenTheSideHasNoWidth() {
  const rest = pickSwipeRest({
    offset: 40,
    leadingWidth: 0,
    trailingWidth: 80,
    openFraction: 0.5,
  })

  expect(rest).toBe('shut')
}

function describePickSwipeRest() {
  test('stays open on the leading side', staysOpenOnTheLeadingSide)
  test('stays open on the trailing side', staysOpenOnTheTrailingSide)
  test(
    'snaps shut when the drag lands on the threshold',
    snapsShutWhenTheDragLandsOnTheThreshold,
  )
  test('snaps shut when the drag is shorter', snapsShutWhenTheDragIsShorter)
  test('snaps shut when the side has no width', snapsShutWhenTheSideHasNoWidth)
}

describe('pickSwipeRest', describePickSwipeRest)
