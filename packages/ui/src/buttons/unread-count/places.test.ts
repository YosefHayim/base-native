import { describe, expect, test } from 'vitest'

import { hasRoomBeside, readCountOverhang } from './unread-count-places'

const SCREEN_WIDTH = 320

function fitsAtTheEnd(count: number, isRightToLeft: boolean) {
  // An icon button with the usual 16 pixels to the end of the screen.
  let place = { left: 268, right: 304 }

  if (isRightToLeft) {
    place = { left: 16, right: 52 }
  }

  return hasRoomBeside({
    ...place,
    overhang: readCountOverhang(count),
    screenWidth: SCREEN_WIDTH,
    isRightToLeft,
  })
}

describe('room for a count beside a button', function describeRoom() {
  test('99+ has none at the end of the screen', function longCount() {
    expect(fitsAtTheEnd(128, false)).toBe(false)
    expect(fitsAtTheEnd(128, true)).toBe(false)
  })

  test('one and two digits have room there', function shortCount() {
    expect(fitsAtTheEnd(3, false)).toBe(true)
    expect(fitsAtTheEnd(42, true)).toBe(true)
  })
})
