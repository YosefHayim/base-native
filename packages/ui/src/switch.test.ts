import { describe, expect, test } from 'vitest'

import { readSwitchPlaces, readSwitchShare } from './switch-places'

const track = { trackWidth: 36, thumbSide: 16, inset: 2 }

describe('the thumb of a switch', function describeThumb() {
  test('on is at the right where reading ends at the right', function readsLeftToRight() {
    const places = readSwitchPlaces({ ...track, isRightToLeft: false })

    expect(places.off.left).toBe(2)
    expect(places.on.left).toBe(18)
  })

  test('on is at the left where reading ends at the left', function readsRightToLeft() {
    const places = readSwitchPlaces({ ...track, isRightToLeft: true })

    expect(places.off.left).toBe(18)
    expect(places.on.left).toBe(2)
  })

  test('dropped past the middle, it is on', function readsDrop() {
    const places = readSwitchPlaces({ ...track, isRightToLeft: true })

    expect(readSwitchShare(places, 12)).toBeGreaterThan(0.5)
    expect(readSwitchShare(places, 24)).toBeLessThan(0.5)
  })
})
