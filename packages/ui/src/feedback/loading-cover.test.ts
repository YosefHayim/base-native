import { describe, expect, test } from 'vitest'

import { planCoverStep } from './loading-cover-time'

describe('when the cover comes and goes', function describeCover() {
  test('it comes only after the delay', function waits() {
    const step = planCoverStep({
      busy: true,
      visible: false,
      delay: 300,
      visibleMilliseconds: 0,
    })

    expect(step).toEqual({ visible: true, afterMilliseconds: 300 })
  })

  test('a fast answer never shows it', function neverFlashes() {
    const step = planCoverStep({
      busy: false,
      visible: false,
      delay: 300,
      visibleMilliseconds: 0,
    })

    expect(step).toBeNull()
  })

  test('once there it stays for half a second', function staysAWhile() {
    const step = planCoverStep({
      busy: false,
      visible: true,
      delay: 300,
      visibleMilliseconds: 120,
    })

    expect(step).toEqual({ visible: false, afterMilliseconds: 380 })
  })

  test('after a long wait it goes at once', function goesAtOnce() {
    const step = planCoverStep({
      busy: false,
      visible: true,
      delay: 300,
      visibleMilliseconds: 4000,
    })

    expect(step).toEqual({ visible: false, afterMilliseconds: 0 })
  })

  test('new work under the same cover keeps it there', function keepsIt() {
    const step = planCoverStep({
      busy: true,
      visible: true,
      delay: 300,
      visibleMilliseconds: 90,
    })

    expect(step).toBeNull()
  })
})
