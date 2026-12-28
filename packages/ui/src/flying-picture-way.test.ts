import { describe, expect, test } from 'vitest'

import {
  describePlace,
  isInSight,
  type MeasuredPlaces,
  type PicturePlace,
  readPlaceAtRest,
  readPlaceOnWay,
  readSeenPlace,
} from './flying-picture-way'

const phone = { width: 400, height: 800 }

// The phone is drawn at half its size, and its new screen has only come in for
// a quarter: 300 of 400 are still missing.
const halfwayIn: MeasuredPlaces = {
  room: { left: 100, top: 50, width: 200, height: 400 },
  roomSize: phone,
  screen: { left: 250, top: 50, width: 200, height: 400 },
  screenAtRest: { left: 0, top: 0, ...phone },
  picture: { left: 260, top: 70, width: 20, height: 20 },
}

describe('where a picture is', () => {
  test('on a screen that is still coming in, it is seen far to the side', () => {
    expect(readSeenPlace(halfwayIn)).toEqual({
      left: 320,
      top: 40,
      width: 40,
      height: 40,
    })
  })

  test('it flies to where the screen will stand, and not to where it is', () => {
    expect(readPlaceAtRest(halfwayIn)).toEqual({
      left: 20,
      top: 40,
      width: 40,
      height: 40,
    })
  })

  test('a row far down the list is out of sight', () => {
    const farDown = { left: 20, top: 900, width: 40, height: 40 }

    expect(isInSight(farDown, phone)).toBe(false)
    expect(isInSight({ ...farDown, top: 700 }, phone)).toBe(true)
  })

  test('a picture that was never drawn is out of sight', () => {
    expect(isInSight({ left: 20, top: 20, width: 0, height: 0 }, phone)).toBe(
      false,
    )
  })
})

describe('the way of a picture', () => {
  const inTheRow: PicturePlace = { left: 0, top: 100, width: 40, height: 40 }
  const onThePage: PicturePlace = { left: 100, top: 20, width: 80, height: 80 }

  test('it turns back from the place where it is', () => {
    expect(readPlaceOnWay(inTheRow, onThePage, 0.5)).toEqual({
      left: 50,
      top: 60,
      width: 60,
      height: 60,
    })
  })

  test('its larger drawing starts as small as the row shows it', () => {
    expect(describePlace(inTheRow, 80)).toEqual({
      translateX: -20,
      translateY: 80,
      scale: 0.5,
    })
    expect(describePlace(onThePage, 80)).toEqual({
      translateX: 100,
      translateY: 20,
      scale: 1,
    })
  })
})
