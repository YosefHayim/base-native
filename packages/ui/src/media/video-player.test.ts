import { describe, expect, test } from 'vitest'

import { readClockLabel, readNextPlaybackRate } from './video-player'

function returnsAZeroClock() {
  expect(readClockLabel(0)).toBe('0:00')
}

function padsTheSeconds() {
  expect(readClockLabel(65)).toBe('1:05')
}

function floorsTheSeconds() {
  expect(readClockLabel(9.9)).toBe('0:09')
}

function returnsZeroForAMissingClock() {
  expect(readClockLabel(Number.NaN)).toBe('0:00')
}

function stepsFromNormal() {
  expect(readNextPlaybackRate(1)).toBe(1.5)
}

function stepsFromFast() {
  expect(readNextPlaybackRate(1.5)).toBe(2)
}

function returnsToNormal() {
  expect(readNextPlaybackRate(2)).toBe(1)
}

function describeReadClockLabel() {
  test('returns a zero clock', returnsAZeroClock)
  test('pads the seconds', padsTheSeconds)
  test('floors the seconds', floorsTheSeconds)
  test('returns zero for a missing clock', returnsZeroForAMissingClock)
}

function describeReadNextPlaybackRate() {
  test('steps from normal speed', stepsFromNormal)
  test('steps from the faster speed', stepsFromFast)
  test('returns to normal speed', returnsToNormal)
}

describe('readClockLabel', describeReadClockLabel)
describe('readNextPlaybackRate', describeReadNextPlaybackRate)
