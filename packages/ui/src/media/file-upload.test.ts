import { describe, expect, test } from 'vitest'

import { readByteLabel, readShownProgress } from './file-upload'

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

describe('the line under a file', function describeLine() {
  test('is whole once the file has arrived, whatever number is left', function drawWholeLine() {
    expect(readShownProgress({ status: 'complete', progress: 90 })).toBe(100)
  })

  test('stops where a failed file stopped', function keepStop() {
    expect(readShownProgress({ status: 'failed', progress: 70 })).toBe(70)
  })

  test('never leaves its row', function keepInside() {
    expect(readShownProgress({ status: 'uploading', progress: 130 })).toBe(100)
    expect(readShownProgress({ status: 'uploading', progress: -5 })).toBe(0)
  })
})
