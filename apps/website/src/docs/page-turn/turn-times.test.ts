import { expect, test } from 'vitest'

import { planArrival, QUIET_TIME, READABLE_TIME } from './turn-times'

test('a page that has already loaded comes at once and shows no wait', () => {
  expect(planArrival({ askedAt: 1000, arrivedAt: 1000 })).toBe(1000)
  expect(planArrival({ askedAt: 1000, arrivedAt: 1100 })).toBe(1100)
})

test('a wait that has just appeared stays long enough to be seen', () => {
  const waitSeenAt = 1000 + QUIET_TIME

  expect(planArrival({ askedAt: 1000, arrivedAt: waitSeenAt + 1 })).toBe(
    waitSeenAt + READABLE_TIME,
  )
})

test('after a long wait the page comes the moment it is there', () => {
  expect(planArrival({ askedAt: 1000, arrivedAt: 9000 })).toBe(9000)
})
