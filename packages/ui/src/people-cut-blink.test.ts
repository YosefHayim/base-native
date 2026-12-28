import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { blinkWhileInView } from './people-cut-blink'

const LONGEST_PAUSE = 6500

beforeEach(function stopTheClock() {
  vi.useFakeTimers()
})

afterEach(function startTheClock() {
  vi.useRealTimers()
})

test('a person who scrolled out of view does not blink', function checkHidden() {
  const drawLids = vi.fn()
  const blink = vi.fn()

  blinkWhileInView({
    findIsInView: function lookFar(answer) {
      answer(false)
    },
    drawLids,
    blink,
  })
  vi.advanceTimersByTime(LONGEST_PAUSE * 4)

  expect(drawLids).not.toHaveBeenCalled()
  expect(blink).not.toHaveBeenCalled()
})

test('the lids are drawn once, before the first blink', function checkLids() {
  const steps: string[] = []

  blinkWhileInView({
    findIsInView: function lookNear(answer) {
      answer(true)
    },
    drawLids: function noteLids() {
      steps.push('lids')
    },
    blink: function noteBlink() {
      steps.push('blink')
    },
  })

  expect(steps).toEqual([])

  vi.advanceTimersByTime(LONGEST_PAUSE * 3)

  expect(steps.slice(0, 3)).toEqual(['lids', 'blink', 'blink'])
  expect(steps.lastIndexOf('lids')).toBe(0)
})

test('nobody blinks after they left the list', function checkStop() {
  const blink = vi.fn()

  const stopBlinking = blinkWhileInView({
    findIsInView: function lookNear(answer) {
      answer(true)
    },
    drawLids: vi.fn(),
    blink,
  })

  stopBlinking()
  vi.advanceTimersByTime(LONGEST_PAUSE * 3)

  expect(blink).not.toHaveBeenCalled()
})
