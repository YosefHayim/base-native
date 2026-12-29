import { describe, expect, test } from 'vitest'

import { readContrast } from '../design/brand-colors'
import {
  readStoreButtonMetrics,
  readStoreButtonPalette,
} from './mobile-app-store-buttons'

// https://developer.apple.com/app-store/marketing/guidelines/
const SMALLEST_BADGE_HEIGHT = 40
const VISIBLE_LINE_CONTRAST = 3

describe('readStoreButtonMetrics', function describeMetrics() {
  test.each(['md', 'lg'] as const)(
    'the %s button is as high as Apple asks, and both lines fit in it',
    function fitsBothLines(size) {
      const metrics = readStoreButtonMetrics(size)
      const lines = metrics.eyebrowLineHeight + metrics.storeNameLineHeight

      expect(metrics.height).toBeGreaterThanOrEqual(SMALLEST_BADGE_HEIGHT)
      expect(lines).toBeLessThan(metrics.height)
    },
  )

  test('an empty quarter of the height is kept beside the logo', function keepsClearSpace() {
    for (const size of ['md', 'lg'] as const) {
      const { height, paddingHorizontal } = readStoreButtonMetrics(size)

      expect(paddingHorizontal).toBe(height / 4)
    }
  })

  test('the large logo and name are larger than the medium ones', function growsTogether() {
    const medium = readStoreButtonMetrics('md')
    const large = readStoreButtonMetrics('lg')

    expect(large.markSide).toBeGreaterThan(medium.markSide)
    expect(large.storeNameSize).toBeGreaterThan(medium.storeNameSize)
  })
})

describe('readStoreButtonPalette', function describePalette() {
  test('the default button is white on black, as the badges are', function isBlack() {
    const { plate, ink } = readStoreButtonPalette('default')

    expect(plate).toBe('#000000')
    expect(ink).toBe('#ffffff')
  })

  test('the outlined button is black on white', function isWhite() {
    const { plate, ink } = readStoreButtonPalette('outline')

    expect(plate).toBe('#ffffff')
    expect(ink).toBe('#000000')
  })

  test('the line shows the black button on a black page', function showsTheEdge() {
    const { border, plate } = readStoreButtonPalette('default')

    expect(readContrast(border, plate)).toBeGreaterThan(VISIBLE_LINE_CONTRAST)
  })
})
