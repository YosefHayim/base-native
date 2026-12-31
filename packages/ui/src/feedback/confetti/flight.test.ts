import { describe, expect, test } from 'vitest'

import {
  type ConfettiFlight,
  type ConfettiPattern,
  LARGEST_CONFETTI_COUNT,
  limitConfettiCount,
  planConfettiFlights,
} from './confetti-flight'

const STAGE_WIDTH = 760
const STAGE_HEIGHT = 420

// Repeats the same numbers from 0 to 1 every time it is created.
function createRepeatableRandom() {
  let seed = 7

  return function readNextNumber() {
    seed = (seed * 16807) % 2147483647

    return seed / 2147483647
  }
}

function planShower(pattern: ConfettiPattern): ConfettiFlight[] {
  return planConfettiFlights({
    count: 70,
    height: STAGE_HEIGHT,
    origin: { across: 0.5, down: 0.65 },
    pattern,
    random: createRepeatableRandom(),
    width: STAGE_WIDTH,
  })
}

function readFirst(places: readonly number[]): number {
  return places.at(0) ?? Number.NaN
}

function readLast(places: readonly number[]): number {
  return places.at(-1) ?? Number.NaN
}

function readMiddle(places: readonly number[]): number {
  return places.at(places.length / 2) ?? Number.NaN
}

function repeatsTheSameFlight() {
  expect(planShower('burst')).toEqual(planShower('burst'))
}

function startsEveryPieceAtTheOrigin() {
  for (const flight of planShower('burst')) {
    expect(readFirst(flight.across)).toBeCloseTo(STAGE_WIDTH * 0.5)
    expect(readFirst(flight.down)).toBeCloseTo(STAGE_HEIGHT * 0.65)
  }
}

function fliesUpAndThenFalls() {
  for (const flight of planShower('burst')) {
    const highest = Math.min(...flight.down)

    expect(highest).toBeLessThan(readFirst(flight.down))
    expect(readLast(flight.down)).toBeGreaterThan(highest + 100)
  }
}

function spreadsToBothSides() {
  const endings = planShower('burst').map(function readEnding(flight) {
    return readLast(flight.across)
  })

  expect(Math.min(...endings)).toBeLessThan(STAGE_WIDTH * 0.35)
  expect(Math.max(...endings)).toBeGreaterThan(STAGE_WIDTH * 0.65)
}

function firesFromBothLowerCorners() {
  const flights = planShower('cannons')

  const fromLeft = flights.filter(function startsLeft(flight) {
    return readFirst(flight.across) == 0
  })
  const fromRight = flights.filter(function startsRight(flight) {
    return readFirst(flight.across) == STAGE_WIDTH
  })

  expect(fromLeft).toHaveLength(35)
  expect(fromRight).toHaveLength(35)

  for (const flight of flights) {
    expect(readFirst(flight.down)).toBeCloseTo(STAGE_HEIGHT)
  }

  for (const flight of fromLeft) {
    expect(readMiddle(flight.across)).toBeGreaterThan(0)
  }

  for (const flight of fromRight) {
    expect(readMiddle(flight.across)).toBeLessThan(STAGE_WIDTH)
  }
}

function rainsFromAboveToBelow() {
  for (const flight of planShower('rain')) {
    expect(readFirst(flight.down)).toBeLessThan(0)
    expect(readLast(flight.down)).toBeGreaterThan(STAGE_HEIGHT)
    expect(flight.down).toEqual(flight.down.toSorted(compareNumbers))
  }
}

function compareNumbers(first: number, second: number): number {
  return first - second
}

function limitsTheCount() {
  expect(limitConfettiCount(5000)).toBe(LARGEST_CONFETTI_COUNT)
  expect(limitConfettiCount(-3)).toBe(0)
  expect(limitConfettiCount(12.4)).toBe(12)
}

function plansOnePieceForEachCount() {
  expect(planShower('rain')).toHaveLength(70)
}

describe('confetti flight', function describeFlight() {
  test('the same numbers give the same flight', repeatsTheSameFlight)
  test('a burst starts every piece at its origin', startsEveryPieceAtTheOrigin)
  test('a burst flies up and then falls', fliesUpAndThenFalls)
  test('a burst spreads to both sides', spreadsToBothSides)
  test('cannons fire inwards from both corners', firesFromBothLowerCorners)
  test('rain crosses the view from top to bottom', rainsFromAboveToBelow)
  test('a shower has as many pieces as asked', plansOnePieceForEachCount)
  test('a shower never has more pieces than the limit', limitsTheCount)
})
