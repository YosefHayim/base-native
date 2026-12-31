import { describe, expect, test } from 'vitest'

import { readPlaceOnPage } from '../hooks/use-place-on-page'
import {
  LONGEST_TURN_MILLISECONDS,
  readTurnStep,
  takeTurn,
  WHOLE_GROUP_MILLISECONDS,
} from './entrance/turns'

const PHONE = { width: 320, height: 600 }

function waitsOfParts(partCount: number) {
  const queue = { nextStart: 0 }
  const step = readTurnStep(partCount)

  return Array.from({ length: partCount }, function takeOneTurn() {
    return takeTurn({ queue, now: 1000, step })
  })
}

function readPlace(left: number, top: number, isRightToLeft = false) {
  const box = { left, top, width: 100, height: 40 }

  return readPlaceOnPage(box, { screen: PHONE, isRightToLeft })
}

describe('a group of entrances', function describeGroup() {
  test('gives parts their turn one after another', function followEachOther() {
    expect(waitsOfParts(3)).toEqual([0, 60, 120])
  })

  test.each([2, 7, 40])(
    'has all %s parts there in under half a second',
    function fitInTime(partCount) {
      const longestWait = Math.max(...waitsOfParts(partCount))
      const whole = longestWait + LONGEST_TURN_MILLISECONDS

      expect(whole).toBeLessThanOrEqual(WHOLE_GROUP_MILLISECONDS)
      expect(WHOLE_GROUP_MILLISECONDS).toBeLessThan(500)
    },
  )

  test('never keeps a part waiting long', function capTheWait() {
    const queue = { nextStart: 9000 }
    const wait = takeTurn({ queue, now: 1000, step: 60 })

    expect(wait + LONGEST_TURN_MILLISECONDS).toBe(WHOLE_GROUP_MILLISECONDS)
  })

  test('does not make a part wait that comes into view later', function late() {
    const queue = { nextStart: 0 }

    takeTurn({ queue, now: 1000, step: 60 })

    expect(takeTurn({ queue, now: 5000, step: 60 })).toBe(0)
  })

  test('plays only what is on the screen', function playWhatIsSeen() {
    expect(readPlace(0, 100)).toBe('seen')
    expect(readPlace(0, 700)).toBe('ahead')
    expect(readPlace(400, 100)).toBe('ahead')
  })

  test('shows what was scrolled past at once', function showPassed() {
    expect(readPlace(0, -500)).toBe('passed')
    expect(readPlace(-200, 100)).toBe('passed')
    expect(readPlace(-200, 100, true)).toBe('ahead')
    expect(readPlace(400, 100, true)).toBe('passed')
  })
})
