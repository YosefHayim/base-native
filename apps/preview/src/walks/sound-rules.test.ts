import { expect, test } from 'vitest'

import { readLiveLevel, readLoudness } from './sound-rules'

test('the wave is quiet where nobody spoke and full where it was loudest', () => {
  const samples = new Float32Array(6000)

  samples.fill(0.4, 3000)

  const levels = readLoudness(samples)

  expect(levels).toHaveLength(60)
  expect(levels[10]).toBe(0)
  expect(levels[50]).toBeCloseTo(1)
})

test('an almost silent recording stays almost flat', () => {
  const samples = new Float32Array(6000).fill(0.001)

  expect(Math.max(...readLoudness(samples))).toBeLessThan(0.1)
})

test('a sound without samples has no wave', () => {
  expect(readLoudness(new Float32Array(0))).toEqual([])
})

test('the live level stays between 0 and 1', () => {
  expect(readLiveLevel(new Float32Array(100))).toBe(0)
  expect(readLiveLevel(new Float32Array(100).fill(0.9))).toBe(1)
})
