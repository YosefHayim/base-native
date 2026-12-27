import { describe, expect, test } from 'vitest'

import { keepCodeDigits } from './email-code-digits'
import { readSecondsLeft, writeSecondsLeft } from './use-resend-wait'

function takesTheCodeOutOfWhatWasPasted() {
  expect(keepCodeDigits('482 913', 6)).toBe('482913')
  expect(keepCodeDigits('Your code is 482-913.', 6)).toBe('482913')
  expect(keepCodeDigits('4829137', 6)).toBe('482913')
}

function countsTheTimeAnAppWasInTheBackground() {
  const startedAt = 10_000

  expect(readSecondsLeft({ startedAt, now: startedAt }, 30)).toBe(30)
  expect(readSecondsLeft({ startedAt, now: startedAt + 12_400 }, 30)).toBe(18)
  expect(readSecondsLeft({ startedAt, now: startedAt + 90_000 }, 30)).toBe(0)
}

function neverWaitsLongerWhenTheClockIsSetBack() {
  expect(readSecondsLeft({ startedAt: 60_000, now: 0 }, 30)).toBe(30)
}

function writesMinutesAndSeconds() {
  expect(writeSecondsLeft(9)).toBe('0:09')
  expect(writeSecondsLeft(75)).toBe('1:15')
}

describe('a code from an email', function describeEmailCode() {
  test(
    'keeps only the digits of a pasted message',
    takesTheCodeOutOfWhatWasPasted,
  )
  test(
    'the wait goes on while the app is in the background',
    countsTheTimeAnAppWasInTheBackground,
  )
  test(
    'the wait never grows when the clock is set back',
    neverWaitsLongerWhenTheClockIsSetBack,
  )
  test('the wait is written as minutes and seconds', writesMinutesAndSeconds)
})
