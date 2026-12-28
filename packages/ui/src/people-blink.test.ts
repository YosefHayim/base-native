import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { blinkWhileInView, isInWindow } from './people-blink'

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

const phone = { width: 390, height: 844 }

test.each([
  { side: 'above', left: 20, top: -90 },
  { side: 'below', left: 20, top: 850 },
  { side: 'to the left', left: -90, top: 200 },
  { side: 'to the right', left: 400, top: 200 },
])('a face $side of the window is not in view', function checkOutside(place) {
  const face = { ...place, width: 80, height: 80 }

  expect(isInWindow(face, phone)).toBe(false)
})

test('a face that is half in the window is in view', function checkHalf() {
  const face = { left: -40, top: 804, width: 80, height: 80 }

  expect(isInWindow(face, phone)).toBe(true)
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
