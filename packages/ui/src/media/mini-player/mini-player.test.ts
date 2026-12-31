import { expect, test } from 'vitest'

import { describeShape, readGrowth, shouldBeOpen } from './mini-player-places'

const phone = {
  stage: { width: 390, height: 800 },
  tabBarHeight: 60,
  topInset: 47,
  bottomInset: 34,
  controlsHeight: 180,
  hasPanel: true,
  padding: 24,
}

test('on a phone the player fills the screen', () => {
  const shape = describeShape(phone)

  expect(shape.open).toEqual({ side: 0, bottom: 0, height: 800 })
  expect(shape.fillsScreen).toBe(true)
})

test('on a wide window the player keeps the width of a phone', () => {
  const stage = { width: 1200, height: 900 }
  const shape = describeShape({ ...phone, stage })

  expect(stage.width - shape.open.side * 2).toBe(440)
  expect(shape.open.bottom).toBe(shape.bar.bottom)
})

test('the bar stands above the tab bar', () => {
  expect(describeShape(phone).bar.bottom).toBeGreaterThan(phone.tabBarHeight)
})

test('the upper edge follows the finger exactly', () => {
  const { bar, travel } = describeShape(phone)
  const barTop = phone.stage.height - bar.bottom - bar.height

  expect(travel).toBe(barTop)
  expect(readGrowth({ startGrowth: 0, movedUp: barTop / 2, travel })).toBe(0.5)
})

test('the cover never covers the words or the controls', () => {
  for (const height of [520, 640, 800, 930]) {
    const shape = describeShape({
      ...phone,
      stage: { width: 390, height },
    })
    const coverBottom = shape.coverOpen.top + shape.coverOpen.side

    expect(coverBottom).toBeLessThanOrEqual(shape.wordsOpen.top)
  }
})

test('the safe area moves the grown player and not the bar', () => {
  const plain = describeShape({ ...phone, bottomInset: 0 })
  const inset = describeShape(phone)

  expect(inset.controlsBottom - plain.controlsBottom).toBe(34)
  expect(inset.bar).toEqual(plain.bar)
})

test('a flick decides from anywhere', () => {
  expect(shouldBeOpen({ growth: 0.1, upwardSpeed: 1, wasOpen: false })).toBe(
    true,
  )
  expect(shouldBeOpen({ growth: 0.95, upwardSpeed: -1, wasOpen: true })).toBe(
    false,
  )
})

test('a quarter of the way is enough, and less goes back', () => {
  const still = { upwardSpeed: 0 }

  expect(shouldBeOpen({ ...still, growth: 0.3, wasOpen: false })).toBe(true)
  expect(shouldBeOpen({ ...still, growth: 0.2, wasOpen: false })).toBe(false)
  expect(shouldBeOpen({ ...still, growth: 0.7, wasOpen: true })).toBe(false)
  expect(shouldBeOpen({ ...still, growth: 0.8, wasOpen: true })).toBe(true)
})
