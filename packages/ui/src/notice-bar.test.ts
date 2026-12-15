import { describe, expect, test } from 'vitest'

import { pickNoticeTravel } from './notice-bar'

function scrollsWhenTheMessageIsWider() {
  const noticeTravel = pickNoticeTravel(240, 120, 16)

  expect(noticeTravel.scrolls).toBe(true)
  expect(noticeTravel.distance).toBe(256)
}

function staysStillWhenTheMessageFits() {
  const noticeTravel = pickNoticeTravel(80, 120, 16)

  expect(noticeTravel.scrolls).toBe(false)
  expect(noticeTravel.distance).toBe(0)
}

function staysStillWhenTheWidthsAreEqual() {
  const noticeTravel = pickNoticeTravel(120, 120, 16)

  expect(noticeTravel.scrolls).toBe(false)
  expect(noticeTravel.distance).toBe(0)
}

function staysStillBeforeTheLaneIsMeasured() {
  const noticeTravel = pickNoticeTravel(80, 0, 16)

  expect(noticeTravel.scrolls).toBe(false)
  expect(noticeTravel.distance).toBe(0)
}

function staysStillBeforeTheMessageIsMeasured() {
  const noticeTravel = pickNoticeTravel(0, 120, 16)

  expect(noticeTravel.scrolls).toBe(false)
  expect(noticeTravel.distance).toBe(0)
}

function describePickNoticeTravel() {
  test(
    'scrolls when the message is wider than the lane',
    scrollsWhenTheMessageIsWider,
  )
  test('stays still when the message fits', staysStillWhenTheMessageFits)
  test(
    'stays still when the widths are equal',
    staysStillWhenTheWidthsAreEqual,
  )
  test(
    'stays still before the lane is measured',
    staysStillBeforeTheLaneIsMeasured,
  )
  test(
    'stays still before the message is measured',
    staysStillBeforeTheMessageIsMeasured,
  )
}

describe('pickNoticeTravel', describePickNoticeTravel)
