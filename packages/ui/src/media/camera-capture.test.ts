import { describe, expect, test } from 'vitest'

import {
  formatFilmedTime,
  readZoomAtPlace,
  readZoomPlace,
  slideWhileFilming,
} from './camera-capture-zoom'

const steps = [
  { value: 1, label: '1×' },
  { value: 2, label: '2×' },
  { value: 6, label: '6×' },
]

describe('the zoom steps', function describeSteps() {
  test('a zoom between two steps stands between them', function standsBetween() {
    expect(readZoomPlace(2, steps)).toBe(1)
    expect(readZoomPlace(4, steps)).toBe(1.5)
  })

  test('a zoom beyond the steps stays at the nearest one', function staysOnScale() {
    expect(readZoomPlace(0.5, steps)).toBe(0)
    expect(readZoomPlace(9, steps)).toBe(2)
    expect(readZoomAtPlace(-1, steps)).toBe(1)
    expect(readZoomAtPlace(7, steps)).toBe(6)
  })

  test('the place of a zoom leads back to the same zoom', function goesBothWays() {
    const place = readZoomPlace(5, steps)

    expect(readZoomAtPlace(place, steps)).toBe(5)
  })

  test('without steps nothing is zoomed', function hasNoSteps() {
    expect(readZoomPlace(3, [])).toBe(0)
    expect(readZoomAtPlace(1, [])).toBe(0)
  })
})

describe('filming with one thumb', function describeFilming() {
  test('sliding up comes closer and sliding down goes back', function zooms() {
    const up = slideWhileFilming({ startPlace: 0, movedUp: 90, stepCount: 3 })
    const down = slideWhileFilming({
      startPlace: 1,
      movedUp: -45,
      stepCount: 3,
    })

    expect(up).toBe(1)
    expect(down).toBe(0.5)
  })

  test('the slide ends at the last step', function endsAtLast() {
    const place = slideWhileFilming({
      startPlace: 1,
      movedUp: 900,
      stepCount: 3,
    })

    expect(place).toBe(2)
  })

  test('the clock counts only whole seconds that have passed', function countsSeconds() {
    expect(formatFilmedTime(0.9)).toBe('0:00')
    expect(formatFilmedTime(75.2)).toBe('1:15')
  })
})
