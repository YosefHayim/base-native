import { describe, expect, test } from 'vitest'

import { summarizeFrames } from './frame-sample-logic'

function returnsNullWhenEmpty() {
  const report = summarizeFrames([], 1)

  expect(report).toBeNull()
}

function reportsMedianMaxAndDropped() {
  const report = summarizeFrames([10, 20, 30], 4)

  expect(report).toEqual({
    runId: 4,
    sampleCount: 3,
    medianFrameMilliseconds: 20,
    maxFrameMilliseconds: 30,
    droppedFrameCount: 2,
  })
}

function describeSummarizeFrames() {
  test('returns null when there are no frames', returnsNullWhenEmpty)
  test(
    'reports the median, the max, and frames over 16.67 ms',
    reportsMedianMaxAndDropped,
  )
}

describe('summarizeFrames', describeSummarizeFrames)
