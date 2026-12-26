import { describe, expect, test } from 'vitest'

import {
  type ApprovalLabels,
  countRiskBars,
  describeChange,
  hasSlidAway,
  isNewValueInForce,
  pickHoldMilliseconds,
  readLinePart,
  readTickPart,
} from './approval-card-rules'

const labels: ApprovalLabels = {
  hold: 'Hold to approve',
  pressAgain: 'Press again',
  hint: 'Press and hold to approve',
  decline: 'Decline',
  approved: 'Approved',
  declined: 'Declined',
  expired: 'Expired',
  before: 'Before',
  after: 'After',
}

describe('risk', function describeRisk() {
  test('more risk takes a longer hold and fills more bars', function grows() {
    expect(pickHoldMilliseconds('medium')).toBeGreaterThan(
      pickHoldMilliseconds('low'),
    )
    expect(pickHoldMilliseconds('high')).toBeGreaterThan(
      pickHoldMilliseconds('medium'),
    )

    const barCounts = [
      countRiskBars('low'),
      countRiskBars('medium'),
      countRiskBars('high'),
    ]

    expect(barCounts).toEqual([1, 2, 3])
  })
})

describe('holding', function describeHolding() {
  test('the line runs through all changes without a gap', function joins() {
    expect(readLinePart(0, 4)).toEqual({ start: 0, end: 0.25 })
    expect(readLinePart(1, 4)).toEqual({ start: 0.25, end: 0.5 })
    expect(readLinePart(3, 4)).toEqual({ start: 0.75, end: 1 })
  })

  test('the last change is ticked only by a full hold', function waits() {
    expect(readTickPart(1, 2).end).toBe(1)
    expect(readTickPart(0, 1).end).toBe(1)
  })

  test('a change is ticked only while the line reaches it', function keepsOrder() {
    const secondTick = readTickPart(1, 20)
    const secondLine = readLinePart(1, 20)

    expect(secondTick.start).toBeGreaterThan(secondLine.start)
    expect(secondTick.end).toBe(secondLine.end)
  })

  test('sliding off the button lets go, a shaky finger does not', function slides() {
    const start = { pageX: 200, pageY: 400 }

    expect(hasSlidAway(start, { pageX: 212, pageY: 390 })).toBe(false)
    expect(hasSlidAway(start, { pageX: 240, pageY: 360 })).toBe(true)
    expect(hasSlidAway(start, { pageX: 200, pageY: 300 })).toBe(true)
  })
})

describe('what is true now', function describeTruth() {
  test('a yes brings the new value, a no keeps the old one', function decides() {
    expect(isNewValueInForce('approved')).toBe(true)
    expect(isNewValueInForce('declined')).toBe(false)
    expect(isNewValueInForce('expired')).toBe(false)
  })
})

describe('what a screen reader hears', function describeHeardWords() {
  test('the old and the new value are told apart in words', function names() {
    const change = { label: 'Reminder', before: '1 hour', after: '1 day' }

    expect(describeChange(change, labels)).toBe(
      'Reminder. Before: 1 hour. After: 1 day',
    )
  })

  test('something new has no old value, something gone no new one', function skips() {
    expect(describeChange({ label: 'To', after: 'Maya' }, labels)).toBe(
      'To. After: Maya',
    )
    expect(describeChange({ label: 'Folder', before: '2024' }, labels)).toBe(
      'Folder. Before: 2024',
    )
  })
})
