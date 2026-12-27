import { describe, expect, it } from 'vitest'

import { isTapAgain, pickHeartLean, planFlight } from './double-tap-like-taps'

const firstTap = { x: 100, y: 200, time: 1000 }

describe('one tap or two', function describeTaps() {
  it('takes a quick second tap on the same spot as a double tap', function takeSecond() {
    expect(isTapAgain(firstTap, { x: 108, y: 190, time: 1180 })).toBe(true)
  })

  it('takes a slow second tap as a new one', function refuseSlow() {
    expect(isTapAgain(firstTap, { x: 100, y: 200, time: 1400 })).toBe(false)
  })

  it('takes a quick tap somewhere else as a new one', function refuseFar() {
    expect(isTapAgain(firstTap, { x: 220, y: 200, time: 1100 })).toBe(false)
  })

  it('never takes the very first tap as a double tap', function refuseFirst() {
    expect(isTapAgain(null, firstTap)).toBe(false)
  })
})

describe('how a heart flies', function describeFlight() {
  it('starts under the finger and ends at its goal', function reachGoal() {
    const flight = planFlight({ x: 60, y: 80 }, { x: 260, y: 380 })

    expect(flight.across.at(0)).toBe(0)
    expect(flight.down.at(0)).toBe(0)
    expect(flight.across.at(-1)).toBe(200)
    expect(flight.down.at(-1)).toBe(300)
  })

  it('leans hearts that follow each other to different sides', function leanBothWays() {
    expect(pickHeartLean(0) * pickHeartLean(1)).toBeLessThan(0)
    expect(pickHeartLean(6)).toBe(pickHeartLean(0))
  })
})
