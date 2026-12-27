import { describe, expect, it } from 'vitest'

import {
  fitRange,
  moveRange,
  readLength,
  readTimeAtPoint,
  readTimeChange,
  spreadEnds,
  writeLength,
  writeTime,
} from './day-ring-time'
import { englishDayRingWords } from './day-ring-words'

const limits = { step: 15, shortest: 60, longest: 720 }
const night = { start: 1395, end: 420 }

describe('a day ring', function describeDayRing() {
  it('counts a night that passes midnight', function countsNight() {
    expect(readLength(night)).toBe(465)
  })

  it('moves the start alone, on a step', function movesStart() {
    const moved = moveRange(night, { grip: 'start', minutes: 52, limits })

    expect(moved).toEqual({ start: 0, end: 420 })
  })

  it('moves the end alone, on a step', function movesEnd() {
    const moved = moveRange(night, { grip: 'end', minutes: 52, limits })

    expect(moved).toEqual({ start: 1395, end: 465 })
  })

  it('moves both ends and keeps the length', function movesBoth() {
    const moved = moveRange(night, { grip: 'both', minutes: 60, limits })

    expect(moved).toEqual({ start: 15, end: 480 })
  })

  it('stops an end at the shortest length', function stopsShort() {
    const moved = moveRange(night, { grip: 'end', minutes: -600, limits })

    expect(moved).toEqual({ start: 1395, end: 15 })
  })

  it('stops an end at the longest length', function stopsLong() {
    const moved = moveRange(night, { grip: 'start', minutes: -900, limits })

    expect(moved).toEqual({ start: 1140, end: 420 })
  })

  it('leaves times alone on a press without a move', function staysPut() {
    const odd = { start: 1387, end: 421 }

    expect(moveRange(odd, { grip: 'end', minutes: 0, limits })).toEqual(odd)
  })

  it('brings times from the app inside the limits', function fitsTimes() {
    const tooLong = { start: -60, end: 900 }

    expect(fitRange(tooLong, limits)).toEqual({ start: 1380, end: 660 })
  })

  it('has midnight on top and six on the right', function readsPlaces() {
    expect(readTimeAtPoint(0, -10)).toBe(0)
    expect(readTimeAtPoint(10, 0)).toBe(360)
    expect(readTimeAtPoint(-10, 0)).toBe(1080)
  })

  it('takes the short way over midnight', function takesShortWay() {
    expect(readTimeChange(1430, 10)).toBe(20)
    expect(readTimeChange(10, 1430)).toBe(-20)
  })

  it('sets close ends side by side so both show', function spreadsEnds() {
    expect(spreadEnds({ start: 600, end: 630 }, 90)).toEqual({
      start: 570,
      end: 660,
    })
    expect(spreadEnds({ start: 630, end: 600 }, 90)).toEqual({
      start: 660,
      end: 570,
    })
    expect(spreadEnds(night, 90)).toEqual(night)
  })

  it('writes times and lengths', function writesWords() {
    expect(writeTime(1455)).toBe('00:15')
    expect(writeLength(465, englishDayRingWords)).toBe('7 h 45')
    expect(writeLength(480, englishDayRingWords)).toBe('8 h')
    expect(writeLength(45, englishDayRingWords)).toBe('45 min')
  })
})
