import { describe, expect, test } from 'vitest'

import {
  isFarEnough,
  isScreenReaderClick,
  readSlideProgress,
} from './confirm-slider'

function slideRight(movedRight: number, isRightToLeft: boolean) {
  return readSlideProgress({
    startProgress: 0,
    movedRight,
    travel: 200,
    isRightToLeft,
  })
}

describe('sliding to confirm', function describeSliding() {
  test('a finger halfway along has the plate halfway', function followsFinger() {
    expect(slideRight(100, false)).toBe(0.5)
  })

  test('in a right-to-left app the plate moves left', function followsLeft() {
    expect(slideRight(-100, true)).toBe(0.5)
    expect(slideRight(100, true)).toBe(0)
  })

  test('the plate never leaves the track', function staysOnTrack() {
    expect(slideRight(900, false)).toBe(1)
    expect(slideRight(-900, false)).toBe(0)
  })

  test('a plate caught on its way back goes on from there', function goesOn() {
    const progress = readSlideProgress({
      startProgress: 0.25,
      movedRight: 100,
      travel: 200,
      isRightToLeft: false,
    })

    expect(progress).toBe(0.75)
  })
})

describe('letting go', function describeLettingGo() {
  test('a little before the end is far enough', function forgivesLastBit() {
    expect(isFarEnough(0.93)).toBe(true)
  })

  test('three quarters of the way is not', function refusesEarlyRelease() {
    expect(isFarEnough(0.75)).toBe(false)
  })
})

describe('a click in a browser', function describeClicks() {
  test('a screen reader clicks without a mouse or a finger', function hears() {
    expect(isScreenReaderClick({ pointerType: '', detail: 0 })).toBe(true)
  })

  test('a mouse or a finger never counts as a screen reader', function waits() {
    const slowMouseClick = { pointerType: 'mouse', detail: 0 }
    const fingerClick = { pointerType: 'touch', detail: 1 }
    const clickInAnOlderBrowser = { detail: 0 }

    expect(isScreenReaderClick(slowMouseClick)).toBe(false)
    expect(isScreenReaderClick(fingerClick)).toBe(false)
    expect(isScreenReaderClick(clickInAnOlderBrowser)).toBe(false)
  })
})
