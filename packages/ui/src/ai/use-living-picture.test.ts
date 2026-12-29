import { expect, test } from 'vitest'
import { isOnScreen } from '../hooks/use-visible-frames'
import { followLevel, pickVoiceLevel } from './use-living-picture'

const screen = { width: 400, height: 800 }

test('a drawing stops when it is scrolled away or its screen is closed', function stopsOutOfSight() {
  const shown = { left: 100, top: 300, width: 136, height: 136 }

  expect(isOnScreen(shown, screen)).toBe(true)
  expect(isOnScreen({ ...shown, top: 799 }, screen)).toBe(true)
  expect(isOnScreen({ ...shown, top: 800 }, screen)).toBe(false)
  expect(isOnScreen({ ...shown, top: -136 }, screen)).toBe(false)
  expect(isOnScreen({ ...shown, left: 400 }, screen)).toBe(false)
  expect(isOnScreen({ left: 0, top: 0, width: 0, height: 0 }, screen)).toBe(
    false,
  )
})

test('a voice counts only while the drawing listens or speaks', function hearsOnlyAVoice() {
  expect(pickVoiceLevel('listening', 0.8)).toBe(0.8)
  expect(pickVoiceLevel('speaking', 0.8)).toBe(0.8)
  expect(pickVoiceLevel('thinking', 0.8)).toBe(0)
  expect(pickVoiceLevel('idle', 0.8)).toBe(0)
  expect(pickVoiceLevel('listening', 7)).toBe(1)
})

test('a microphone that sends no real number counts as silence', function survivesABrokenLevel() {
  expect(pickVoiceLevel('listening', Number.NaN)).toBe(0)
  expect(pickVoiceLevel('speaking', Number.NEGATIVE_INFINITY)).toBe(0)
})

test('a new level arrives within a tenth of a second and never overshoots', function arrivesSoon() {
  let heardLevel = 0

  for (const step of Array<number>(6).fill(1 / 60)) {
    heardLevel = followLevel(heardLevel, { level: 1, step })
  }

  expect(heardLevel).toBeGreaterThan(0.8)
  expect(followLevel(heardLevel, { level: 1, step: 5 })).toBeLessThanOrEqual(1)
})
