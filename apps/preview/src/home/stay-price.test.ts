import { describe, expect, test } from 'vitest'

import { countNights, readStayPrice } from './stay-price'

function countsTheNightsBetweenTwoDays() {
  const dates = { from: new Date(2027, 4, 12), to: new Date(2027, 4, 15) }

  expect(countNights(dates)).toBe(3)
}

function countsNoNightsUntilBothDaysAreChosen() {
  expect(countNights({ from: new Date(2027, 4, 12), to: null })).toBe(0)
}

function addsThePickupOnceForTheWholeStay() {
  expect(readStayPrice(3, false)).toBe(420)
  expect(readStayPrice(3, true)).toBe(455)
}

function chargesNothingBeforeDatesAreChosen() {
  expect(readStayPrice(0, true)).toBe(0)
}

describe('the booking on the front page', function describeBooking() {
  test('counts the nights between two days', countsTheNightsBetweenTwoDays)
  test(
    'counts no nights until both days are chosen',
    countsNoNightsUntilBothDaysAreChosen,
  )
  test(
    'adds the pickup once for the whole stay',
    addsThePickupOnceForTheWholeStay,
  )
  test(
    'charges nothing before dates are chosen',
    chargesNothingBeforeDatesAreChosen,
  )
})
