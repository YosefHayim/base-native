import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { waitForCopies } from './theme-scene-copies'

beforeEach(function stopTheClock() {
  vi.useFakeTimers()
})

afterEach(function startTheClock() {
  vi.useRealTimers()
})

test('a phone page that never tells its place is given up after a second', async function givesUp() {
  const { areInPlace } = waitForCopies()

  await vi.advanceTimersByTimeAsync(1000)

  expect(await areInPlace).toBe(false)
})

test('the scene starts as soon as every phone page is in its place', async function starts() {
  const { areInPlace, stop } = waitForCopies()

  stop(true)

  expect(await areInPlace).toBe(true)
})
