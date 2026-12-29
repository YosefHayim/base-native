import { describe, expect, test } from 'vitest'

import {
  describeMinutesLeft,
  findReachedMark,
  formatClockTime,
  measureShareLeft,
  pickShownSeconds,
  pickTickMilliseconds,
  readAgain,
  spreadLabels,
} from './candle-timer-clock'
import { englishCandleTimerWords } from './candle-timer-words'

const breadMarks = [
  { secondsLeft: 1200, label: 'Take off the lid' },
  { secondsLeft: 600, label: 'Turn the bread' },
]

function countsSleep() {
  const beforeSleep = { secondsLeft: 1500, readAt: 1000 }

  expect(readAgain(beforeSleep, 601_000).secondsLeft).toBe(900)
}

function endsDuringSleep() {
  const beforeSleep = { secondsLeft: 60, readAt: 0 }

  expect(readAgain(beforeSleep, 9_000_000).secondsLeft).toBe(0)
}

function neverGrows() {
  const before = { secondsLeft: 60, readAt: 500_000 }

  expect(readAgain(before, 100_000).secondsLeft).toBe(60)
}

function wakesWithTheSecond() {
  expect(pickTickMilliseconds(10.25, 1500)).toBe(250)
  expect(pickTickMilliseconds(10, 1500)).toBe(1000)
}

function wakesMoreOften() {
  expect(pickTickMilliseconds(10, 40)).toBe(100)
}

function followsTheApp() {
  expect(pickShownSeconds(59.4, 30)).toBe(30)
}

function keepsPartsOfTheSecond() {
  expect(pickShownSeconds(59.4, 60)).toBe(59.4)
}

function isAsHighAsTheTimeLeft() {
  expect(measureShareLeft(375, 1500)).toBe(0.25)
}

function staysOnTheDish() {
  expect(measureShareLeft(2000, 1500)).toBe(1)
  expect(measureShareLeft(-5, 1500)).toBe(0)
  expect(measureShareLeft(0, 0)).toBe(0)
}

function movesNamesApart() {
  expect(spreadLabels([40, 45, 120], 20)).toEqual([40, 60, 120])
}

function tellsNewsOnce() {
  expect(findReachedMark(breadMarks, 1201)).toBeUndefined()
  expect(findReachedMark(breadMarks, 1199.5)?.label).toBe('Take off the lid')
  expect(findReachedMark(breadMarks, 1100)).toBeUndefined()
}

function writesTime() {
  expect(formatClockTime(1500)).toBe('25:00')
  expect(formatClockTime(65)).toBe('1:05')
  expect(formatClockTime(3905)).toBe('1:05:05')
}

function speaksMinutes() {
  const words = englishCandleTimerWords

  expect(describeMinutesLeft(1080, words)).toBe('18 minutes left')
  expect(describeMinutesLeft(61, words)).toBe('1 minute left')
  expect(describeMinutesLeft(59, words)).toBe('Less than a minute left')
}

describe('candle timer', function testCandle() {
  test('ten minutes of sleep are ten minutes less', countsSleep)
  test('a candle can burn down while the phone sleeps', endsDuringSleep)
  test('a clock that was set back does not make it grow', neverGrows)
  test('it wakes when the shown second changes', wakesWithTheSecond)
  test('a short candle wakes more often, without steps', wakesMoreOften)
  test('a time set by the app wins over the own count', followsTheApp)
  test('in the same second the own count is finer', keepsPartsOfTheSecond)
  test('the wax is as high as the time that is left', isAsHighAsTheTimeLeft)
  test('the wax is never too high or below the dish', staysOnTheDish)
  test('names that would touch are moved apart', movesNamesApart)
  test('a mark is news only when just reached', tellsNewsOnce)
  test('hours are written only when there are any', writesTime)
  test('the time is spoken in minutes', speaksMinutes)
})
