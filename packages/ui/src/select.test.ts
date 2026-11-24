import { describe, expect, test } from 'vitest'

import { readItemAlignedTop, readListOverflows, readPopperTop } from './select'

function returnsFifty() {
  const frameTop = 10
  const frameHeight = 36

  const popperTop = readPopperTop(frameTop, frameHeight)

  expect(popperTop).toBe(50)
}

function describeReadPopperTop() {
  test('sits 4 pixels under a trigger at 10 with height 36', returnsFifty)
}

describe('readPopperTop', describeReadPopperTop)

function returnsTheTriggerTop() {
  const frameTop = 100

  const alignedTop = readItemAlignedTop(frameTop, null)

  expect(alignedTop).toBe(100)
}

function returnsSeventyTwo() {
  const frameTop = 100
  const selectedOffset = 28

  const alignedTop = readItemAlignedTop(frameTop, selectedOffset)

  expect(alignedTop).toBe(72)
}

function describeReadItemAlignedTop() {
  test('stays on the trigger when nothing is chosen', returnsTheTriggerTop)
  test('lines the chosen row up with the trigger', returnsSeventyTwo)
}

describe('readItemAlignedTop', describeReadItemAlignedTop)

function returnsTrueWhenTaller() {
  const contentHeight = 400
  const viewportHeight = 200

  const listOverflows = readListOverflows(contentHeight, viewportHeight)

  expect(listOverflows).toBe(true)
}

function returnsFalseWhenShorter() {
  const contentHeight = 120
  const viewportHeight = 200

  const listOverflows = readListOverflows(contentHeight, viewportHeight)

  expect(listOverflows).toBe(false)
}

function returnsFalseWhenContentIsMissing() {
  const listOverflows = readListOverflows(null, 200)

  expect(listOverflows).toBe(false)
}

function returnsFalseWhenViewportIsMissing() {
  const listOverflows = readListOverflows(400, null)

  expect(listOverflows).toBe(false)
}

function describeReadListOverflows() {
  test(
    'returns true when the list is taller than the viewport',
    returnsTrueWhenTaller,
  )
  test('returns false when the list fits', returnsFalseWhenShorter)
  test(
    'returns false when the content height is missing',
    returnsFalseWhenContentIsMissing,
  )
  test(
    'returns false when the viewport height is missing',
    returnsFalseWhenViewportIsMissing,
  )
}

describe('readListOverflows', describeReadListOverflows)
