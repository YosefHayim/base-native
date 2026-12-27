import { describe, expect, test } from 'vitest'

import {
  type CountdownPart,
  englishWords,
  readTickDelay,
  readTimeLeft,
  sayTimeLeft,
  splitTimeLeft,
} from './countdown'

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const ALL_UNITS = ['days', 'hours', 'minutes', 'seconds'] as const

function readAmounts(parts: readonly CountdownPart[]) {
  return parts.map(function readAmount(part) {
    return part.amount
  })
}

function splitsTheTimeOverTheUnits() {
  const timeLeft = 2 * DAY + 4 * HOUR + 15 * MINUTE + 8 * SECOND

  expect(readAmounts(splitTimeLeft(timeLeft, ALL_UNITS))).toEqual([2, 4, 15, 8])
}

function putsDaysIntoHoursWhenDaysAreNotShown() {
  const parts = splitTimeLeft(2 * DAY + 3 * HOUR, ['hours', 'minutes'])

  expect(readAmounts(parts)).toEqual([51, 0])
}

function showsTheLargestUnitFirst() {
  const parts = splitTimeLeft(HOUR + 5 * SECOND, ['seconds', 'hours'])

  expect(parts).toEqual([
    { unit: 'hours', amount: 1 },
    { unit: 'seconds', amount: 5 },
  ])
}

function neverShowsZeroBeforeTheEnd() {
  expect(readAmounts(splitTimeLeft(1, ['seconds']))).toEqual([1])
  expect(readAmounts(splitTimeLeft(20 * MINUTE, ['days', 'hours']))).toEqual([
    0, 1,
  ])
}

function carriesARoundedUnitToTheNextOne() {
  const parts = splitTimeLeft(DAY - 1, ['days', 'hours'])

  expect(readAmounts(parts)).toEqual([1, 0])
}

function staysAtZeroAfterTheEnd() {
  const timeLeft = readTimeLeft(1000, 90_000)

  expect(timeLeft).toBe(0)
  expect(readAmounts(splitTimeLeft(timeLeft, ALL_UNITS))).toEqual([0, 0, 0, 0])
}

function wakesUpWhenTheShownSecondChanges() {
  expect(readTickDelay(4250)).toBe(250)
  expect(readTickDelay(4000)).toBe(1000)
}

function describeCountdownTime() {
  test('splits the time over the units', splitsTheTimeOverTheUnits)
  test(
    'puts days into hours when days are not shown',
    putsDaysIntoHoursWhenDaysAreNotShown,
  )
  test('shows the largest unit first', showsTheLargestUnitFirst)
  test('never shows zero before the end', neverShowsZeroBeforeTheEnd)
  test(
    'carries a rounded unit to the next one',
    carriesARoundedUnitToTheNextOne,
  )
  test('stays at zero after the end', staysAtZeroAfterTheEnd)
  test(
    'wakes up when the shown second changes',
    wakesUpWhenTheShownSecondChanges,
  )
}

describe('time left', describeCountdownTime)

function saysTheTimeWithoutSeconds() {
  const parts = splitTimeLeft(DAY + 4 * HOUR + 8 * SECOND, ALL_UNITS)

  expect(sayTimeLeft(parts, englishWords)).toBe('1 day, 4 hours left')
}

function saysTheLastMinuteWithoutCounting() {
  const parts = splitTimeLeft(42 * SECOND, ALL_UNITS)

  expect(sayTimeLeft(parts, englishWords)).toBe('Less than a minute left')
}

function saysThatTimeIsUp() {
  const parts = splitTimeLeft(0, ALL_UNITS)

  expect(sayTimeLeft(parts, englishWords)).toBe('Time is up')
}

describe('words for a screen reader', function describeSpokenTime() {
  test('says the time without seconds', saysTheTimeWithoutSeconds)
  test(
    'says the last minute without counting',
    saysTheLastMinuteWithoutCounting,
  )
  test('says that time is up', saysThatTimeIsUp)
})
