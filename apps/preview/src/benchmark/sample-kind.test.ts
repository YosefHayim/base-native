import { describe, expect, test } from 'vitest'

import { readSampleKindFromUrl } from './sample-kind'

function readsTheProfileKind() {
  const kind = readSampleKindFromUrl('base-native://benchmark?profile=tamagui')

  expect(kind).toBe('tamagui')
}

function readsTheProfileKindAfterAnotherQuery() {
  const kind = readSampleKindFromUrl(
    'base-native://benchmark?foo=bar&profile=expoUi',
  )

  expect(kind).toBe('expoUi')
}

function ignoresMissingAndUnknownKinds() {
  expect(readSampleKindFromUrl('base-native://benchmark')).toBeNull()
  expect(readSampleKindFromUrl('base-native://benchmark?profile=phone')).toBeNull()
}

function describeReadSampleKindFromUrl() {
  test('reads a profile kind', readsTheProfileKind)
  test('reads a profile kind after another query', readsTheProfileKindAfterAnotherQuery)
  test('ignores missing and unknown kinds', ignoresMissingAndUnknownKinds)
}

describe('readSampleKindFromUrl', describeReadSampleKindFromUrl)
