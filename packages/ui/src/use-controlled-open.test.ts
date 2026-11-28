import { describe, expect, test } from 'vitest'

import { readOpenFlag } from './use-controlled-open'

function usesControlledTrue() {
  expect(readOpenFlag(true, false)).toBe(true)
}

function usesControlledFalse() {
  expect(readOpenFlag(false, true)).toBe(false)
}

function usesStoredTrue() {
  expect(readOpenFlag(undefined, true)).toBe(true)
}

function usesStoredFalse() {
  expect(readOpenFlag(undefined, false)).toBe(false)
}

describe('readOpenFlag', function describeReadOpenFlag() {
  test('uses a controlled true over stored false', usesControlledTrue)
  test('uses a controlled false over stored true', usesControlledFalse)
  test('uses stored true when uncontrolled', usesStoredTrue)
  test('uses stored false when uncontrolled', usesStoredFalse)
})
