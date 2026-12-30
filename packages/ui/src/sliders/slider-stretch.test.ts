import { describe, expect, test } from 'vitest'

import {
  LONGEST_STRETCH,
  readPulledPast,
  readStretch,
} from './slider-stretch-moves'

function staysAsItIsOnTheTrack() {
  const pulledPast = readPulledPast({ along: 90, length: 200, fromEnd: false })

  expect(pulledPast).toBe(0)
}

function countsPastTheFarSideTowardTheMaximum() {
  const pulledPast = readPulledPast({ along: 230, length: 200, fromEnd: false })

  expect(pulledPast).toBe(30)
}

function turnsRoundWhenTheValueGrowsTheOtherWay() {
  const pulledPast = readPulledPast({ along: -30, length: 200, fromEnd: true })

  expect(pulledPast).toBe(30)
}

function stretchesLessAndLess() {
  const firstStretch = readStretch(60)
  const secondStretch = readStretch(120) - firstStretch

  expect(secondStretch).toBeLessThan(firstStretch)
}

function neverGetsLongerThanTheLongest() {
  expect(readStretch(100000)).toBeLessThan(LONGEST_STRETCH)
  expect(readStretch(-100000)).toBeGreaterThan(-LONGEST_STRETCH)
}

describe('Pulling a slider past its end', function describeStretch() {
  test('does nothing while the finger is on the track', staysAsItIsOnTheTrack)
  test(
    'counts past the far side toward the maximum',
    countsPastTheFarSideTowardTheMaximum,
  )
  test(
    'turns round when the value grows the other way',
    turnsRoundWhenTheValueGrowsTheOtherWay,
  )
  test('stretches less and less', stretchesLessAndLess)
  test('never gets longer than 12 points', neverGetsLongerThanTheLongest)
})
