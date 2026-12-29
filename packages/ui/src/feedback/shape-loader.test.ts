import { describe, expect, it } from 'vitest'

import {
  easeChange,
  type LoaderShape,
  mixOutlines,
  readLoaderMoment,
  readOutline,
} from './shape-loader-outlines'

const everyShape: readonly LoaderShape[] = [
  'circle',
  'flower',
  'pill',
  'square',
  'sun',
  'triangle',
]

function measureArea(radii: readonly number[]): number {
  let squares = 0

  for (const radius of radii) {
    squares += radius * radius
  }

  return squares / radii.length
}

describe('shape loader', function describeShapeLoader() {
  it('gives every shape the same area, so none looks bigger', function evenSizes() {
    const circleArea = measureArea(readOutline('circle'))

    for (const shape of everyShape) {
      expect(measureArea(readOutline(shape))).toBeCloseTo(circleArea)
    }
  })

  it('keeps every shape inside its box, also while it goes too far', function inside() {
    for (const shape of everyShape) {
      const furthest = mixOutlines({
        from: readOutline('circle'),
        to: readOutline(shape),
        share: Math.max(easeChange(0.3), easeChange(0.4), easeChange(0.5)),
      })

      expect(Math.max(...furthest)).toBeLessThanOrEqual(1)
    }
  })

  it('rests as one whole shape before the next change', function resting() {
    const resting = readLoaderMoment({
      shapes: ['circle', 'sun'],
      moment: 0.9,
    })

    expect(resting.radii).toEqual(readOutline('sun'))
  })

  it('goes from the last shape to the first without a jump', function around() {
    const shapes: readonly LoaderShape[] = ['circle', 'square', 'sun']
    const end = readLoaderMoment({ shapes, moment: 2.9999 })
    const start = readLoaderMoment({ shapes, moment: 0 })

    expect(end.radii).toEqual(start.radii)
  })
})
