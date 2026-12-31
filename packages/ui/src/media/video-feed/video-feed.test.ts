import { describe, expect, it } from 'vitest'

import {
  isNearClip,
  pickClipIndex,
  readScrubShare,
  writeClock,
  writeShortCount,
} from './video-feed-rules'

describe('which clip plays', function describePlaying() {
  it('plays the next clip once more than half of it is in sight', function takeOver() {
    expect(pickClipIndex(290, 600, 4)).toBe(0)
    expect(pickClipIndex(310, 600, 4)).toBe(1)
  })

  it('stays on the first and the last clip when pulled past them', function stayInside() {
    expect(pickClipIndex(-80, 600, 4)).toBe(0)
    expect(pickClipIndex(2600, 600, 4)).toBe(3)
  })

  it('starts with the first clip before the feed knows its height', function startFirst() {
    expect(pickClipIndex(0, 0, 4)).toBe(0)
  })

  it('draws only the clip in sight and the ones beside it', function drawFew() {
    expect(isNearClip(4, 5)).toBe(true)
    expect(isNearClip(6, 5)).toBe(true)
    expect(isNearClip(7, 5)).toBe(false)
  })
})

describe('moving along the film', function describeScrub() {
  const halfway = { startShare: 0.5, width: 300, isRightToLeft: false }

  it('moves by as much as the finger moved', function followFinger() {
    expect(readScrubShare({ ...halfway, movedAcross: 0 })).toBe(0.5)
    expect(readScrubShare({ ...halfway, movedAcross: 60 })).toBeCloseTo(0.7)
  })

  it('stops at the start and at the end', function stopAtEnds() {
    expect(readScrubShare({ ...halfway, movedAcross: 400 })).toBe(1)
    expect(readScrubShare({ ...halfway, movedAcross: -400 })).toBe(0)
  })

  it('runs the other way in a right-to-left app', function mirror() {
    const mirrored = { ...halfway, movedAcross: 60, isRightToLeft: true }

    expect(readScrubShare(mirrored)).toBeCloseTo(0.3)
  })

  it('writes seconds the way a clock does', function writeSeconds() {
    expect(writeClock(8.7)).toBe('0:08')
    expect(writeClock(75)).toBe('1:15')
  })
})

describe('the number below an action', function describeCounts() {
  it('is written in full while it has room', function writeInFull() {
    expect(writeShortCount(86, 'en')).toBe('86')
    expect(writeShortCount(9999, 'en')).toBe('9,999')
  })

  it('is short from ten thousand', function writeShort() {
    expect(writeShortCount(12_400, 'en')).toBe('12.4K')
    expect(writeShortCount(3_000_000, 'en')).toBe('3M')
  })

  it('follows the language of the app', function followLanguage() {
    expect(writeShortCount(1284, 'de')).toBe('1.284')
  })
})
