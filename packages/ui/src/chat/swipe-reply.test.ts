import { describe, expect, it } from 'vitest'

import {
  isPullStart,
  REPLY_DISTANCE,
  readPull,
  willReply,
} from './swipe-reply-pull'

describe('pulling a message', function pulling() {
  it('follows the finger until it will be answered', function follow() {
    expect(readPull({ movedRight: 30, isRightToLeft: false })).toBe(30)
    expect(willReply(readPull({ movedRight: 55, isRightToLeft: false }))).toBe(
      false,
    )
    expect(willReply(readPull({ movedRight: 56, isRightToLeft: false }))).toBe(
      true,
    )
  })

  it('gives less and less after that', function resist() {
    const near = readPull({ movedRight: 80, isRightToLeft: false })
    const far = readPull({ movedRight: 900, isRightToLeft: false })

    expect(near).toBeGreaterThan(REPLY_DISTANCE)
    expect(near).toBeLessThan(80)
    expect(far).toBeGreaterThan(near)
    expect(far).toBeLessThan(84)
  })

  it('goes the reading way, so left in Hebrew', function readingWay() {
    expect(readPull({ movedRight: -30, isRightToLeft: true })).toBe(30)
    expect(readPull({ movedRight: 30, isRightToLeft: true })).toBe(0)
    expect(readPull({ movedRight: -30, isRightToLeft: false })).toBe(0)
  })

  it('leaves scrolling to the list', function scrolling() {
    const sideways = { movedRight: 12, movedDown: 3, isRightToLeft: false }
    const downward = { movedRight: 12, movedDown: 14, isRightToLeft: false }
    const backward = { movedRight: -20, movedDown: 0, isRightToLeft: false }

    expect(isPullStart(sideways)).toBe(true)
    expect(isPullStart(downward)).toBe(false)
    expect(isPullStart(backward)).toBe(false)
  })
})
