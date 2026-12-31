import { describe, expect, test } from 'vitest'

import { planLightPath } from './shimmer-text'

describe('the light over a text', function describeLight() {
  test('passes from the first letter to the last', function passesOver() {
    const path = planLightPath({ textWidth: 120, isRightToLeft: false })

    expect(path.lightStart).toBeLessThan(0)
    expect(path.lightEnd).toBe(120)
  })

  test('passes the other way over Hebrew and Arabic', function passesBack() {
    const path = planLightPath({ textWidth: 120, isRightToLeft: true })

    expect(path.lightStart).toBe(120)
    expect(path.lightEnd).toBeLessThan(0)
  })
})
