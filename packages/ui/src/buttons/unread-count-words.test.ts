import { describe, expect, test } from 'vitest'

import {
  englishUnreadCountWords,
  pickUnreadMark,
  readUnreadLabel,
  writeUnreadCount,
} from './unread-count-words'

function sayAlerts(count: number | null, hasDot: boolean) {
  return readUnreadLabel({
    label: 'Alerts',
    count,
    hasDot,
    describeUnread: englishUnreadCountWords.unread,
  })
}

describe('unread mark', function describeMark() {
  test('a number wins over a dot', function numberWins() {
    expect(pickUnreadMark(3, false)).toBe('count')
    expect(pickUnreadMark(3, true)).toBe('count')
  })

  test('without a number the dot shows', function dotShows() {
    expect(pickUnreadMark(null, true)).toBe('dot')
    expect(pickUnreadMark(0, true)).toBe('dot')
  })

  test('nothing unread shows nothing', function nothingShows() {
    expect(pickUnreadMark(null, false)).toBe('plain')
    expect(pickUnreadMark(0, false)).toBe('plain')
    expect(pickUnreadMark(-2, false)).toBe('plain')
  })
})

describe('unread words', function describeWords() {
  test('numbers above 99 are written 99+', function shortensNumbers() {
    expect(writeUnreadCount(99)).toBe('99')
    expect(writeUnreadCount(100)).toBe('99+')
  })

  test('a screen reader hears the exact number', function saysExactNumber() {
    expect(sayAlerts(3, false)).toBe('Alerts, 3 unread')
    expect(sayAlerts(120, false)).toBe('Alerts, 120 unread')
  })

  test('a screen reader hears that the dot means new', function saysNew() {
    expect(sayAlerts(null, true)).toBe('Alerts, new')
    expect(sayAlerts(0, true)).toBe('Alerts, new')
  })

  test('without a mark the control keeps its own words', function staysQuiet() {
    expect(sayAlerts(0, false)).toBeUndefined()
  })
})
