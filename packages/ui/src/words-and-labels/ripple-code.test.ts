import { expect, test } from 'vitest'

import { readQrModules } from '../media/qr-code'
import {
  ageRipples,
  floatSquare,
  listDarkPlaces,
  RIPPLE_SECONDS,
  type Ripple,
} from './ripple-code-water'

const code = readQrModules('https://touchmade.dev')
const darkPlaces = listDarkPlaces(code.dark)
const middle = code.side / 2
const touchInTheMiddle: Ripple = { x: middle, y: middle, age: 0 }

function floatAll(ripples: readonly Ripple[]) {
  return darkPlaces.map(function float(place) {
    return floatSquare(place, { codeSide: code.side, ripples })
  })
}

const flatSquares = darkPlaces.map(function restOnItsPlace(place) {
  return { ...place, side: 1 }
})

test('a code that nobody touched shows exactly the squares of the QR code', () => {
  const darkCount = code.dark.flat().filter(Boolean).length

  expect(darkPlaces).toHaveLength(darkCount)
  expect(floatAll([])).toEqual(flatSquares)
})

test('a touch moves the squares', () => {
  const ripples = ageRipples([touchInTheMiddle], 0.3)

  expect(floatAll(ripples)).not.toEqual(flatSquares)
})

test('every square is back on its place when the ripple is over, so a camera can read it', () => {
  const ripples = ageRipples([touchInTheMiddle], RIPPLE_SECONDS)

  expect(ripples).toEqual([])
  expect(floatAll(ripples)).toEqual(flatSquares)
})

test('just before the end the squares are almost there, so nothing jumps', () => {
  const ripples = ageRipples([touchInTheMiddle], RIPPLE_SECONDS - 0.02)

  for (const [position, square] of floatAll(ripples).entries()) {
    const flatSquare = flatSquares[position]

    expect(square.x).toBeCloseTo(flatSquare?.x ?? 0, 1)
    expect(square.y).toBeCloseTo(flatSquare?.y ?? 0, 1)
    expect(square.side).toBeCloseTo(1, 1)
  }
})

test('the ripple reaches a square far away later than a near one', () => {
  const water = { codeSide: code.side, ripples: [{ x: 0, y: 0, age: 0.1 }] }
  const nearPlace = { x: 2, y: 2 }
  const farPlace = { x: code.side - 1, y: code.side - 1 }

  expect(floatSquare(nearPlace, water)).not.toEqual({ ...nearPlace, side: 1 })
  expect(floatSquare(farPlace, water)).toEqual({ ...farPlace, side: 1 })
})

test('many touches at once never throw a square off the plate', () => {
  const manyTouches = Array.from({ length: 20 }, function touch(_, position) {
    return { x: position, y: position / 2, age: 0.2 + position / 50 }
  })

  for (const [position, square] of floatAll(manyTouches).entries()) {
    const place = darkPlaces[position] ?? { x: 0, y: 0 }

    expect(Math.abs(square.x - place.x)).toBeLessThan(1)
    expect(Math.abs(square.y - place.y)).toBeLessThan(1)
    expect(square.side).toBeGreaterThan(0.5)
  }
})
