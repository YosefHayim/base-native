import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { startLeaveTimer } from './leave-timer'

describe('how long a toast stays', function describeLeaving() {
  beforeEach(function stopTheClock() {
    vi.useFakeTimers()
  })

  afterEach(function giveBackTheClock() {
    vi.useRealTimers()
  })

  it('leaves when its time is over', function leavesOnTime() {
    const leave = vi.fn()

    startLeaveTimer(4000, leave)

    vi.advanceTimersByTime(3999)
    expect(leave).not.toHaveBeenCalled()

    vi.advanceTimersByTime(1)
    expect(leave).toHaveBeenCalledTimes(1)
  })

  it('stays as long as it is held', function staysWhileHeld() {
    const leave = vi.fn()
    const timer = startLeaveTimer(4000, leave)

    vi.advanceTimersByTime(1000)
    timer.pause()
    vi.advanceTimersByTime(60_000)

    expect(leave).not.toHaveBeenCalled()
  })

  it('keeps only the time it had left', function keepsTimeLeft() {
    const leave = vi.fn()
    const timer = startLeaveTimer(4000, leave)

    vi.advanceTimersByTime(1000)
    timer.pause()
    vi.advanceTimersByTime(60_000)
    timer.resume()

    vi.advanceTimersByTime(2999)
    expect(leave).not.toHaveBeenCalled()

    vi.advanceTimersByTime(1)
    expect(leave).toHaveBeenCalledTimes(1)
  })

  it('never leaves twice', function leavesOnce() {
    const leave = vi.fn()
    const timer = startLeaveTimer(4000, leave)

    timer.resume()
    vi.advanceTimersByTime(60_000)

    expect(leave).toHaveBeenCalledTimes(1)
  })
})
