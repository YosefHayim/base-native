import { describe, expect, test } from 'vitest'

import { isHintClosedByTap } from './hint'

function closesWhenThePageIsTapped() {
  const isClosed = isHintClosedByTap('page')

  expect(isClosed).toBe(true)
}

function staysOpenWhenTheControlIsTapped() {
  const isClosed = isHintClosedByTap('control')

  expect(isClosed).toBe(false)
}

function staysOpenWhenTheCalloutIsTapped() {
  const isClosed = isHintClosedByTap('callout')

  expect(isClosed).toBe(false)
}

function describeIsHintClosedByTap() {
  test('closes when the page is tapped', closesWhenThePageIsTapped)
  test(
    'stays open when the control is tapped',
    staysOpenWhenTheControlIsTapped,
  )
  test(
    'stays open when the callout is tapped',
    staysOpenWhenTheCalloutIsTapped,
  )
}

describe('isHintClosedByTap', describeIsHintClosedByTap)
