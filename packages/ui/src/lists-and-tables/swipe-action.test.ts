import { describe, expect, test } from 'vitest'

import {
  isFullPull,
  pickSwipeRest,
  type SwipePull,
  type SwipeRelease,
  stretchPull,
} from './swipe-action-pull'

const SLOW_RELEASE: SwipeRelease = {
  offset: 0,
  velocity: 0,
  leadingWidth: 100,
  trailingWidth: 80,
  openFraction: 0.5,
}
const PULL: SwipePull = {
  offset: 0,
  leadingWidth: 100,
  trailingWidth: 80,
  leadingFullWidth: null,
  trailingFullWidth: null,
}

function release(changes: Partial<SwipeRelease>) {
  return pickSwipeRest({ ...SLOW_RELEASE, ...changes })
}

describe('letting go of a row', function describeLettingGo() {
  test('stays open past half of the buttons', function staysOpen() {
    expect(release({ offset: 51 })).toBe('leading')
    expect(release({ offset: -41 })).toBe('trailing')
  })

  test('snaps shut at half of the buttons or less', function snapsShut() {
    expect(release({ offset: 50 })).toBe('shut')
    expect(release({ offset: -10 })).toBe('shut')
  })

  test('snaps shut on a side without buttons', function staysShut() {
    expect(release({ offset: 40, leadingWidth: 0, velocity: 1 })).toBe('shut')
  })

  test('opens with a short quick flick', function opensByFlick() {
    expect(release({ offset: 15, velocity: 0.8 })).toBe('leading')
    expect(release({ offset: -15, velocity: -0.8 })).toBe('trailing')
  })

  test('closes with a short quick flick back', function closesByFlick() {
    expect(release({ offset: 90, velocity: -0.8 })).toBe('shut')
    expect(release({ offset: -70, velocity: 0.8 })).toBe('shut')
  })
})

describe('pulling past the buttons', function describePullingPast() {
  test('gives way only a little', function rubberBand() {
    expect(stretchPull({ ...PULL, offset: 200 })).toBe(130)
    expect(stretchPull({ ...PULL, offset: -180 })).toBe(-110)
  })

  test('follows the finger when a full pull is on', function followsFinger() {
    const offset = stretchPull({
      ...PULL,
      offset: -250,
      trailingFullWidth: 320,
    })

    expect(offset).toBe(-250)
  })
})

describe('a full pull', function describeFullPull() {
  test('counts from most of the way across the row', function farEnough() {
    const sizes = { buttonsWidth: 80, rowWidth: 320 }

    expect(isFullPull({ ...sizes, distance: 192 })).toBe(true)
    // Pulled back before letting go.
    expect(isFullPull({ ...sizes, distance: 191 })).toBe(false)
  })

  test('is always well past the buttons', function pastTheButtons() {
    const sizes = { buttonsWidth: 200, rowWidth: 320 }

    expect(isFullPull({ ...sizes, distance: 230 })).toBe(false)
    expect(isFullPull({ ...sizes, distance: 240 })).toBe(true)
  })
})
