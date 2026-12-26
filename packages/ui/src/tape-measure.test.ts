import { describe, expect, it } from 'vitest'

import {
  listNearTicks,
  readKeyTarget,
  resistAtEnds,
  settleOnStep,
} from './tape-measure-scale'

const height = { min: 100, max: 230, step: 1 }
const keys = { ...height, pageSteps: 10, isRightToLeft: false }

describe('tape measure', function describeTapeMeasure() {
  it('settles on a whole step', function settles() {
    expect(settleOnStep(4.7, { min: 0, max: 10, step: 0.5 })).toBe(4.5)
  })

  it('never settles past an end', function staysInside() {
    expect(settleOnStep(500, height)).toBe(230)
    expect(settleOnStep(3, height)).toBe(100)
  })

  it('rests on the last whole step before an end', function restsBeforeEnd() {
    const oddEnds = { min: 5, max: 33, step: 10 }
    const oddKeys = { ...oddEnds, pageSteps: 10, isRightToLeft: false }

    expect(settleOnStep(100, oddEnds)).toBe(30)
    expect(settleOnStep(5, oddEnds)).toBe(10)
    expect(readKeyTarget('End', 20, oddKeys)).toBe(30)
    expect(readKeyTarget('Home', 20, oddKeys)).toBe(10)
  })

  it('stays inside when no whole step fits between the ends', function fits() {
    expect(settleOnStep(2, { min: 1, max: 3, step: 10 })).toBe(1)
  })

  it('reaches an end that is a small step', function reachesSmallStep() {
    expect(settleOnStep(9, { min: 0, max: 0.3, step: 0.1 })).toBe(0.3)
  })

  it('gives only a little when pulled past an end', function resists() {
    expect(resistAtEnds(238, height)).toBe(232)
    expect(resistAtEnds(900, height)).toBe(234)
    expect(resistAtEnds(92, height)).toBe(98)
    expect(resistAtEnds(172, height)).toBe(172)
  })

  it('prints only the lines near the marker', function printsNear() {
    const ticks = listNearTicks({
      position: 172,
      step: 1,
      ticksBefore: 2,
      ticksAfter: 3,
    })

    expect(ticks).toEqual([170, 171, 172, 173, 174, 175])
  })

  it('prints nothing before zero', function startsAtZero() {
    const ticks = listNearTicks({
      position: 1,
      step: 1,
      ticksBefore: 3,
      ticksAfter: 1,
    })

    expect(ticks).toEqual([0, 1, 2])
  })

  it('moves by one step, by a page, and to the ends by key', function byKey() {
    expect(readKeyTarget('ArrowRight', 172, keys)).toBe(173)
    expect(readKeyTarget('PageDown', 172, keys)).toBe(162)
    expect(readKeyTarget('Home', 172, keys)).toBe(100)
    expect(readKeyTarget('End', 172, keys)).toBe(230)
    expect(readKeyTarget('a', 172, keys)).toBeNull()
  })

  it('turns the arrows around right to left', function mirrored() {
    const mirroredKeys = { ...keys, isRightToLeft: true }

    expect(readKeyTarget('ArrowLeft', 172, mirroredKeys)).toBe(173)
  })
})
