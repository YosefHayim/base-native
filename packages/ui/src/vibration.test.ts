import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { vibrateWithPauses } from './vibration'

// Every test starts a second later, so the test before is not felt any more.
const testClock = { startsAt: Date.now() }

function skipsWhatComesTooSoon() {
  const vibrate = vi.fn()

  vibrateWithPauses(vibrate, 'tick')
  vi.advanceTimersByTime(39)
  vibrateWithPauses(vibrate, 'tick')

  expect(vibrate).toHaveBeenCalledTimes(1)

  vi.advanceTimersByTime(1)
  vibrateWithPauses(vibrate, 'success')

  expect(vibrate).toHaveBeenCalledTimes(2)
  expect(vibrate).toHaveBeenLastCalledWith('success')
}

function sharesOnePause() {
  const vibrateSwitch = vi.fn()
  const vibrateDial = vi.fn()

  vibrateWithPauses(vibrateSwitch, 'tick')
  vibrateWithPauses(vibrateDial, 'tick')

  expect(vibrateDial).not.toHaveBeenCalled()
}

function staysStillWithoutAFunction() {
  const vibrate = vi.fn()

  vibrateWithPauses(null, 'tick')
  vibrateWithPauses(vibrate, 'tick')

  expect(vibrate).toHaveBeenCalledTimes(1)
}

describe('vibration', function describeVibration() {
  beforeEach(function waitForAStillPhone() {
    testClock.startsAt += 1000
    vi.useFakeTimers()
    vi.setSystemTime(testClock.startsAt)
  })

  afterEach(function goBackToRealTime() {
    vi.useRealTimers()
  })

  test('never comes twice within 40 milliseconds', skipsWhatComesTooSoon)
  test('all controls share the pause', sharesOnePause)
  test('an app without vibration stays still', staysStillWithoutAFunction)
})
