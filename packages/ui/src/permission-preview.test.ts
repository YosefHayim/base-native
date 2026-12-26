import { describe, expect, test } from 'vitest'

import { PERSON_DOT_RADIUS, placeArea } from './permission-preview-area'

describe('the area on the location map', function describeArea() {
  test('the approximate area holds the whole dot of the person', function holdsThePerson() {
    const area = placeArea('approximate')
    const distance = Math.hypot(area.across, area.down)

    expect(distance + PERSON_DOT_RADIUS).toBeLessThan(area.radius)
  })

  test('the person is not in the middle of the approximate area', function hidesTheMiddle() {
    const area = placeArea('approximate')
    const distance = Math.hypot(area.across, area.down)

    expect(distance).toBeGreaterThan(PERSON_DOT_RADIUS * 2)
  })

  test('the exact area is centred on the person', function centresOnThePerson() {
    const area = placeArea('exact')

    expect([area.across, area.down]).toEqual([0, 0])
  })
})
