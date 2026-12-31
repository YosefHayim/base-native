import { describe, expect, test } from 'vitest'
import { design } from '../design/design'
import { readConfigColor } from './chart'
import { pickOutline } from './chart-boxes'
import {
  readLineDash,
  readSeriesColor,
  readSeriesForm,
} from './chart-series-look'

const fourSeries = [0, 1, 2, 3]

describe('four series in one chart', function describeFourSeries() {
  test('no two of them look alike, also without any color', function differsWithoutColor() {
    expect(new Set(fourSeries.map(readSeriesForm)).size).toBe(4)
    expect(new Set(fourSeries.map(readLineDash)).size).toBe(4)
  })

  test('the first one wears the color of the brand', function wearsBrand() {
    const brandDesign = { ...design, primaryInk: '#0a5bd8' }

    expect(readSeriesColor(0, brandDesign)).toBe('#0a5bd8')
    expect(readSeriesColor(2, brandDesign)).not.toBe('#0a5bd8')
  })

  test('a very thin bar still shows its hole', function keepsHole() {
    const thinBar = { x: 0, y: 0, width: 3, height: 60 }

    expect(pickOutline(thinBar) * 2).toBeLessThan(thinBar.width)
  })
})

describe('the colors of the app', function describeOwnColors() {
  const config = {
    loaves: { label: 'Loaves sold', color: '#b45309' },
    pastries: { label: 'Pastries sold' },
  }

  test('a color of the app replaces the one of the design', function usesOwnColor() {
    expect(readSeriesColor(1, design, '#b45309')).toBe('#b45309')
  })

  test('a series finds its color by its name or its label', function findsColor() {
    expect(readConfigColor(config, 'loaves')).toBe('#b45309')
    expect(readConfigColor(config, 'Loaves sold')).toBe('#b45309')
    expect(readConfigColor(config, 'pastries')).toBeUndefined()
    expect(readConfigColor(null, 'loaves')).toBeUndefined()
  })
})
