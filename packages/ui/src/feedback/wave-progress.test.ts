import { describe, expect, it } from 'vitest'

import {
  drawWave,
  limitDone,
  listOffsetsOfOneWave,
  pickWaveShare,
} from './wave-progress-line'

describe('wave progress', function describeWaveProgress() {
  it('waves with its whole height in the middle of the work', function working() {
    expect(pickWaveShare({ value: 50, paused: false })).toBe(1)
  })

  it('lies flat while it is paused', function paused() {
    expect(pickWaveShare({ value: 50, paused: true })).toBe(0)
    expect(pickWaveShare({ value: null, paused: true })).toBe(0)
  })

  it('calms down on the way to its end and is flat when done', function finishing() {
    const almostDone = pickWaveShare({ value: 96, paused: false })

    expect(almostDone).toBeGreaterThan(0)
    expect(almostDone).toBeLessThan(1)
    expect(pickWaveShare({ value: 100, paused: false })).toBe(0)
  })

  it('waves along its whole length when nobody knows how long it takes', function unknown() {
    expect(pickWaveShare({ value: null, paused: false })).toBe(1)
    expect(limitDone(null)).toBe(100)
  })

  it('never fills less than nothing or more than everything', function limits() {
    expect(limitDone(-20)).toBe(0)
    expect(limitDone(140)).toBe(100)
  })

  it('draws a straight line at rest', function flat() {
    const line = drawWave({ length: 20, height: 0, waveLength: 20, middle: 5 })
    const points = line.slice(1).split('L')

    const isFlat = points.every(function isInTheMiddle(point) {
      return point.endsWith(' 5.00')
    })

    expect(isFlat).toBe(true)
  })

  it('ends a round of waves where it began, so nothing jumps', function noJump() {
    const offsets = listOffsetsOfOneWave({
      distance: 33,
      height: 4,
      waveLength: 28,
    })

    expect(offsets.at(-1)).toBeCloseTo(offsets[0] ?? 0)
    expect(Math.max(...offsets)).toBeCloseTo(4, 0)
  })
})
