import { describe, expect, test } from 'vitest'

import { readFileArtwork } from './file-icon-artwork'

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

function describeReadFileArtwork() {
  test('returns null when the kind is unknown', returnsNullWhenTheKindIsUnknown)
  test('returns the pdf icon', returnsThePdfIcon)
  test(
    'keeps gray different from the default tone',
    keepsGrayDifferentFromDefault,
  )
}

describe('readFileArtwork', describeReadFileArtwork)
