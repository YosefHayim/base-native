import { describe, expect, test } from 'vitest'

import {
  countBars,
  pickBarSizes,
  snapToPixels,
  swellAtHead,
} from './sharp-bars'

const quietBars = [0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2]

describe('bars of a wave', function describeBars() {
  test.each([1, 1.5, 2, 2.625, 3])(
    'every bar and gap is a whole number of pixels at %sx',
    function fillsWholePixels(pixelDensity) {
      const { barWidth, barStep } = pickBarSizes(pixelDensity)

      expect((barWidth * pixelDensity) % 1).toBeCloseTo(0)
      expect((barStep * pixelDensity) % 1).toBeCloseTo(0)
      expect(barStep).toBeGreaterThan(barWidth)
    },
  )

  test('only whole bars are drawn, the last one without a gap', function fits() {
    const sizes = { barWidth: 3, barStep: 5 }

    expect(countBars(13, sizes)).toBe(3)
    expect(countBars(12, sizes)).toBe(2)
    expect(countBars(0, sizes)).toBe(0)
  })

  test('the played part ends on a whole pixel', function endsSharp() {
    expect(snapToPixels(10.4, 1)).toBe(10)
    expect(snapToPixels(10.4, 2)).toBe(10.5)
  })
})

describe('swelling while the sound plays', function describeSwelling() {
  test('the bars where the sound is rise the most', function risesAtHead() {
    const bars = swellAtHead({
      bars: quietBars,
      playedBars: 4.5,
      liveliness: 1,
    })

    expect(Math.max(...bars)).toBe(bars[4])
    expect(bars[4]).toBeGreaterThan(0.25)
    expect(bars[0]).toBeCloseTo(0.2, 1)
  })

  test('a paused wave stands still', function standsStill() {
    const bars = swellAtHead({
      bars: quietBars,
      playedBars: 4.5,
      liveliness: 0,
    })

    expect(bars).toEqual(quietBars)
  })

  test('the loudest bar never leaves the wave', function staysInside() {
    const bars = swellAtHead({ bars: [1], playedBars: 0.5, liveliness: 1 })

    expect(bars).toEqual([1])
  })
})
