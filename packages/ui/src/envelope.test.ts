import { describe, expect, test } from 'vitest'

import {
  ENVELOPE_HEIGHT_SHARE,
  easeOverMoment,
  measureLetterPath,
  openingMoments,
  VISIBLE_POCKET_SHARE,
} from './envelope-timeline'

const STAGE_WIDTH = 300
const ENVELOPE_HEIGHT = STAGE_WIDTH * ENVELOPE_HEIGHT_SHARE
const VISIBLE_POCKET = ENVELOPE_HEIGHT * VISIBLE_POCKET_SHARE

function measureStageFor(letterHeight: number) {
  const height = letterHeight + VISIBLE_POCKET

  return {
    height,
    openEnvelopeTop: height - ENVELOPE_HEIGHT,
    path: measureLetterPath({ width: STAGE_WIDTH, height }),
  }
}

describe('the way of the letter', function describeLetterPath() {
  test('a long letter is made small enough to fit in the envelope', function fitsLongLetter() {
    const { path, openEnvelopeTop, height } = measureStageFor(900)
    const foldedBottom =
      path.letterTopInPocket + path.foldLine * path.foldedScale

    expect(path.letterTopInPocket).toBeGreaterThan(openEnvelopeTop)
    expect(foldedBottom).toBeLessThan(height)
  })

  test('a short letter keeps almost its full size', function keepsShortLetter() {
    const { path } = measureStageFor(260)

    expect(path.foldedScale).toBeCloseTo(0.94)
  })

  test('a risen letter has left the envelope completely', function leavesEnvelope() {
    for (const letterHeight of [260, 420, 900]) {
      const { path, openEnvelopeTop } = measureStageFor(letterHeight)
      const foldedBottom =
        path.letterTopWhenRisen + path.foldLine * path.foldedScale

      expect(foldedBottom).toBeCloseTo(openEnvelopeTop)
    }
  })

  test('a sealed envelope waits in the middle of its room', function waitsInMiddle() {
    const { path, openEnvelopeTop } = measureStageFor(400)
    const roomAbove = openEnvelopeTop + path.sealedEnvelopeShift
    const roomBelow = -path.sealedEnvelopeShift

    expect(roomAbove).toBeCloseTo(roomBelow)
  })
})

describe('the order of the opening', function describeOrder() {
  test('the letter comes in front only after it has risen', function risesFirst() {
    const { letterRises, letterComesForward } = openingMoments

    expect(letterComesForward.starts).toBeGreaterThanOrEqual(letterRises.ends)
  })

  test('the envelope lies still before the letter moves in front', function liesStill() {
    const { envelopeSinks, letterComesForward } = openingMoments

    expect(envelopeSinks.ends).toBeLessThan(letterComesForward.starts)
  })

  test('a moment starts and ends slowly', function easesInAndOut() {
    const { inputRange, outputRange } = easeOverMoment({
      starts: 0.2,
      ends: 0.4,
    })

    expect(inputRange.at(0)).toBeCloseTo(0.2)
    expect(inputRange.at(-1)).toBeCloseTo(0.4)
    expect(outputRange.at(1)).toBeLessThan(0.05)
    expect(outputRange.at(-2)).toBeGreaterThan(0.95)
  })
})
