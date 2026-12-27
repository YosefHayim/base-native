import { describe, expect, test } from 'vitest'

import { pickTrendTone, readTrend, writeTrendShare } from './trend-line-rules'

describe('the trend of a line', function describeTrend() {
  test('compares the last amount with the first one', function compare() {
    expect(readTrend([200, 90, 250])).toEqual({ direction: 'up', share: 0.25 })
    expect(readTrend([200, 300, 150])).toEqual({
      direction: 'down',
      share: -0.25,
    })
  })

  test('is flat when it ends where it began', function endWhereItBegan() {
    expect(readTrend([40, 70, 40])).toEqual({ direction: 'flat', share: 0 })
    expect(readTrend([])).toEqual({ direction: 'flat', share: 0 })
  })

  test('goes up from below zero', function riseFromLoss() {
    expect(readTrend([-200, -100])).toEqual({ direction: 'up', share: 0.5 })
  })

  test('names no share when it started at zero', function startAtZero() {
    const trend = readTrend([0, 12])

    expect(trend).toEqual({ direction: 'up', share: null })
    expect(writeTrendShare(trend.share)).toBe('')
  })
})

describe('good and bad news', function describeTone() {
  test('falling is good where less is better', function fallingIsGood() {
    expect(pickTrendTone('down', 'down')).toBe('good')
    expect(pickTrendTone('up', 'down')).toBe('bad')
    expect(pickTrendTone('down', 'up')).toBe('bad')
    expect(pickTrendTone('flat', 'up')).toBe('neutral')
  })
})

describe('the words beside the line', function describeWords() {
  test('writes one decimal, and none from 100 percent on', function write() {
    expect(writeTrendShare(-0.0425)).toBe('4.3%')
    expect(writeTrendShare(1.284)).toBe('128%')
    expect(writeTrendShare(0)).toBe('0%')
  })
})
