import { describe, expect, test } from 'vitest'

import {
  listFileIconKinds,
  readFileArtwork,
  readFileIconSide,
} from './file-icon'

function returnsNullWhenTheKindIsUnknown() {
  const artwork = readFileArtwork('not-a-kind', 'default')

  expect(artwork).toBeNull()
}

function returnsThePdfIcon() {
  const artwork = readFileArtwork('pdf', 'default')

  expect(artwork?.startsWith('<svg')).toBe(true)
}

function keepsGrayDifferentFromDefault() {
  const plain = readFileArtwork('pdf', 'default')
  const gray = readFileArtwork('pdf', 'gray')

  expect(gray).not.toBeNull()
  expect(gray).not.toBe(plain)
}

function returnsTheSmallSide() {
  expect(readFileIconSide('sm')).toBe(24)
}

function returnsTheMediumSide() {
  expect(readFileIconSide('md')).toBe(40)
}

function returnsTheLargeSide() {
  expect(readFileIconSide('lg')).toBe(48)
}

function returnsTheExtraLargeSide() {
  expect(readFileIconSide('xl')).toBe(64)
}

function listsTheRegisteredKinds() {
  const kinds = listFileIconKinds()

  expect(kinds).toContain('pdf')
  expect(kinds.length).toBeGreaterThan(40)
}

function keepsThreeTonesForEveryKind() {
  for (const kind of listFileIconKinds()) {
    for (const tone of ['default', 'gray', 'solid'] as const) {
      expect(readFileArtwork(kind, tone)?.startsWith('<svg')).toBe(true)
    }
  }
}

function describeReadFileArtwork() {
  test('returns null when the kind is unknown', returnsNullWhenTheKindIsUnknown)
  test('returns the pdf icon', returnsThePdfIcon)
  test(
    'keeps gray different from the default tone',
    keepsGrayDifferentFromDefault,
  )
  test('lists the registered kinds', listsTheRegisteredKinds)
  test('keeps three tones for every kind', keepsThreeTonesForEveryKind)
}

function describeReadFileIconSide() {
  test('returns the small side', returnsTheSmallSide)
  test('returns the medium side', returnsTheMediumSide)
  test('returns the large side', returnsTheLargeSide)
  test('returns the extra large side', returnsTheExtraLargeSide)
}

describe('readFileArtwork', describeReadFileArtwork)
describe('readFileIconSide', describeReadFileIconSide)
