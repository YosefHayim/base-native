import { describe, expect, it } from 'vitest'

import {
  drawDriftingLine,
  drawGrain,
  listOrbitPlaces,
} from './moving-background-drawing'

function listHeights(line: string): number[] {
  return line
    .slice(1)
    .split('L')
    .map(function readHeight(point) {
      return Number(point.split(' ')[1])
    })
}

describe('moving background', function describeMovingBackground() {
  it('repeats each line after one width, so the drift never jumps', function repeats() {
    const line = drawDriftingLine({
      width: 300,
      height: 200,
      lineIndex: 3,
      lineCount: 9,
    })
    const heights = listHeights(line)
    const widthInSteps = (heights.length - 1) / 2

    expect(heights.slice(0, widthInSteps + 1)).toEqual(
      heights.slice(widthInSteps),
    )
  })

  it('keeps the first and the last line inside the box', function inside() {
    for (const lineIndex of [0, 8]) {
      const heights = listHeights(
        drawDriftingLine({ width: 300, height: 200, lineIndex, lineCount: 9 }),
      )

      expect(Math.min(...heights)).toBeGreaterThan(-10)
      expect(Math.max(...heights)).toBeLessThan(210)
    }
  })

  it('draws the same grain on the server and on the phone', function sameGrain() {
    const grain = drawGrain({ count: 50, side: 100, seed: 7 })

    expect(drawGrain({ count: 50, side: 100, seed: 7 })).toBe(grain)
    expect(grain.split('M')).toHaveLength(51)
  })

  it('brings the light back to where it began', function wholeRound() {
    const places = listOrbitPlaces({ start: 0.3, reach: 40 })

    expect(places.at(-1)).toBeCloseTo(places[0] ?? 0)
  })
})
