import { describe, expect, it } from 'vitest'

import {
  followShake,
  GLOSS_PACE,
  GLOSS_REACH,
  limitShare,
  MOST_GIVE_WAY,
  readDevelopingMilliseconds,
  readGiveWay,
  readGoal,
  readPercent,
  startShakeTrack,
} from './developing-photo-time'

function countShakes(fingerPlaces: number[]) {
  let track = startShakeTrack(0)

  for (const fingerX of fingerPlaces) {
    track = followShake(track, fingerX)
  }

  return track.shakeCount
}

describe('how far a print may come', function describeGoal() {
  it('stays grey while the picture is loading', function staysGrey() {
    expect(readGoal({ progress: undefined, state: 'loading' })).toBe(0)
  })

  it('comes up in full once the picture is there', function comesUp() {
    expect(readGoal({ progress: undefined, state: 'ready' })).toBe(1)
  })

  it('never goes further than the app’s own progress', function followsApp() {
    expect(readGoal({ progress: 0.4, state: 'loading' })).toBe(0.4)
    expect(readGoal({ progress: 0.4, state: 'ready' })).toBe(0.4)
  })

  it('reads a progress outside 0 to 1 as the nearest end', function limits() {
    expect(limitShare(1.7)).toBe(1)
    expect(limitShare(-0.2)).toBe(0)
    expect(limitShare(Number.NaN)).toBe(0)
  })
})

describe('how long the rest takes', function describeTime() {
  it('takes its share of the whole time', function takesShare() {
    const milliseconds = readDevelopingMilliseconds({
      from: 0.5,
      goal: 1,
      seconds: 8,
      shakeCount: 0,
    })

    expect(milliseconds).toBe(4000)
  })

  it('comes a little sooner with each shake', function comesSooner() {
    const milliseconds = readDevelopingMilliseconds({
      from: 0,
      goal: 1,
      seconds: 6.9,
      shakeCount: 1,
    })

    expect(milliseconds).toBeCloseTo(6000)
  })

  it('never comes at once, however long it is shaken', function hasLimit() {
    const milliseconds = readDevelopingMilliseconds({
      from: 0,
      goal: 1,
      seconds: 10,
      shakeCount: 500,
    })

    expect(milliseconds).toBe(4000)
  })

  it('goes back to grey quickly', function goesBack() {
    const milliseconds = readDevelopingMilliseconds({
      from: 1,
      goal: 0,
      seconds: 10,
      shakeCount: 0,
    })

    expect(milliseconds).toBe(400)
  })
})

describe('what counts as a shake', function describeShakes() {
  it('counts each turn of the finger', function countsTurns() {
    expect(countShakes([20, 40, 10, 50])).toBe(2)
  })

  it('does not count one long pull', function ignoresPull() {
    expect(countShakes([20, 60, 120, 200])).toBe(0)
  })

  it('does not count a trembling hand', function ignoresTrembling() {
    expect(countShakes([30, 26, 31, 25, 30])).toBe(0)
  })

  it('gives way less and less, never past its limit', function holdsBack() {
    expect(readGiveWay(2000)).toBeLessThan(MOST_GIVE_WAY)
    expect(readGiveWay(-2000)).toBeGreaterThan(-MOST_GIVE_WAY)
    expect(readGiveWay(20)).toBeGreaterThan(10)
  })

  it('never shows the edge of the light', function coversPicture() {
    const furthestLeft = readGiveWay(5000) * GLOSS_PACE
    const furthestRight = readGiveWay(-5000) * GLOSS_PACE

    expect(furthestLeft).toBeLessThan(-70)
    expect(GLOSS_REACH + furthestLeft).toBeGreaterThanOrEqual(0)
    expect(furthestRight - GLOSS_REACH).toBeLessThanOrEqual(0)
  })
})

describe('what is said', function describeWords() {
  it('says whole tens, and 100 only when finished', function saysTens() {
    expect(readPercent(0.47)).toBe(40)
    expect(readPercent(0.999)).toBe(90)
    expect(readPercent(1)).toBe(100)
  })
})
