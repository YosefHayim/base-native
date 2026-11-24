import { describe, expect, test } from 'vitest'

import { readByteLabel } from './file-upload'

function returnsBytesUnderAKilobyte() {
  expect(readByteLabel(512)).toBe('512 B')
}

function returnsKilobytes() {
  expect(readByteLabel(2048)).toBe('2 KB')
}

function returnsMegabytes() {
  expect(readByteLabel(2_000_000)).toBe('2 MB')
}

function describeReadByteLabel() {
  test('returns bytes under a kilobyte', returnsBytesUnderAKilobyte)
  test('returns kilobytes', returnsKilobytes)
  test('returns megabytes', returnsMegabytes)
}

describe('readByteLabel', describeReadByteLabel)
