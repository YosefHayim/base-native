import { describe, expect, it } from 'vitest'

import { pickNextRow, placeMenu } from './split-button-place'

const phone = { screenWidth: 390, screenHeight: 800, isRightToLeft: false }

describe('split button', function describeSplitButton() {
  it('opens its menu under the end with the arrow', function underTheArrow() {
    const place = placeMenu({
      ...phone,
      button: { left: 140, top: 100, width: 200, height: 40 },
      menuHeight: 180,
    })

    expect(place.left + place.width).toBe(340)
    expect(place.top).toBe(146)
    expect(place.opensUp).toBe(false)
  })

  it('opens on the other side where people read from right to left', function mirrored() {
    const place = placeMenu({
      ...phone,
      button: { left: 40, top: 100, width: 200, height: 40 },
      menuHeight: 180,
      isRightToLeft: true,
    })

    expect(place.left).toBe(40)
  })

  it('opens upwards when there is no room below', function upwards() {
    const place = placeMenu({
      ...phone,
      button: { left: 140, top: 740, width: 200, height: 40 },
      menuHeight: 180,
    })

    expect(place.opensUp).toBe(true)
    expect(place.top + 180).toBe(734)
  })

  it('never leaves the screen on a narrow phone', function narrow() {
    const place = placeMenu({
      button: { left: 4, top: 100, width: 130, height: 40 },
      menuHeight: 180,
      screenWidth: 320,
      screenHeight: 560,
      isRightToLeft: false,
    })

    expect(place.left).toBeGreaterThanOrEqual(12)
    expect(place.left + place.width).toBeLessThanOrEqual(308)
  })

  it('passes by actions that can not be chosen', function passesBy() {
    const isDisabledByRow = [false, true, false]

    expect(
      pickNextRow({ key: 'ArrowDown', currentRow: 0, isDisabledByRow }),
    ).toBe(2)
    expect(
      pickNextRow({ key: 'ArrowUp', currentRow: 2, isDisabledByRow }),
    ).toBe(0)
  })

  it('goes from the last action back to the first', function around() {
    const isDisabledByRow = [true, false, false]

    expect(
      pickNextRow({ key: 'ArrowDown', currentRow: 2, isDisabledByRow }),
    ).toBe(1)
    expect(pickNextRow({ key: 'End', currentRow: 1, isDisabledByRow })).toBe(2)
  })
})
