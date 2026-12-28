import { expect, test } from 'vitest'

import { pickPhonesThatFit, placePhones } from './phone-places'

const wideRoom = { width: 1104, height: 530 }
const phoneRoom = { width: 358, height: 470 }

test('a wide window starts with both phones, a narrow one with the iPhone', function startsWithWhatFits() {
  expect(pickPhonesThatFit(wideRoom.width)).toBe('both')
  expect(pickPhonesThatFit(phoneRoom.width)).toBe('iphone')
})

test('two phones stand beside each other and fit in the room', function fitsTwo() {
  const { phoneWidth, rowWidth, places } = placePhones({
    choice: 'both',
    room: wideRoom,
    wordsHeight: 0,
  })

  const firstEnd = places.iphone.middle + phoneWidth / 2
  const secondStart = places.android.middle - phoneWidth / 2
  const secondEnd = places.android.middle + phoneWidth / 2

  expect(places.iphone.isShown && places.android.isShown).toBe(true)
  expect(firstEnd).toBeLessThan(secondStart)
  expect(secondEnd).toBeLessThanOrEqual(wideRoom.width)
  expect(rowWidth).toBe(wideRoom.width)
})

test('two phones never touch the words beside them', function staysBelowWords() {
  const { phoneHeight } = placePhones({
    choice: 'both',
    room: wideRoom,
    wordsHeight: 60,
  })

  expect(phoneHeight).toBeLessThan(wideRoom.height - 60)
})

test('in a narrow window the second phone peeks in at the side', function peeksIn() {
  const { phoneWidth, rowWidth, places } = placePhones({
    choice: 'both',
    room: phoneRoom,
    wordsHeight: 0,
  })

  const secondStart = places.android.middle - phoneWidth / 2

  expect(rowWidth).toBeGreaterThan(phoneRoom.width)
  expect(places.iphone.middle).toBe(phoneRoom.width / 2)
  expect(secondStart).toBeLessThan(phoneRoom.width)
})

test('one phone stands in the middle and is as tall as the room', function fillsRoom() {
  const { phoneHeight, places } = placePhones({
    choice: 'android',
    room: wideRoom,
    wordsHeight: 60,
  })

  expect(places.android).toEqual({ isShown: true, middle: 552 })
  expect(places.iphone.isShown).toBe(false)
  expect(wideRoom.height - phoneHeight).toBeLessThan(5)
})
