import { describe, expect, test } from 'vitest'

import {
  findStepIndex,
  isPulledAway,
  isSecondTap,
  pickEarlierStepId,
  pickNextStepId,
  readTrayShift,
} from './step-tray-rules'

const steps = [{ id: 'amount' }, { id: 'person' }, { id: 'check' }]

describe('going through the steps', () => {
  test('the button leads to the next step, and after the last one it is done', () => {
    expect(pickNextStepId(steps, 0)).toBe('person')
    expect(pickNextStepId(steps, 1)).toBe('check')
    expect(pickNextStepId(steps, 2)).toBeNull()
  })

  test('a double tap presses the button of one step, not of two', () => {
    expect(isSecondTap(1200, 1000)).toBe(true)
    expect(isSecondTap(1600, 1000)).toBe(false)
    expect(isSecondTap(1000, Number.NEGATIVE_INFINITY)).toBe(false)
  })

  test('back leads to the step before, and the first one has none', () => {
    expect(pickEarlierStepId(steps, 2)).toBe('person')
    expect(pickEarlierStepId(steps, 0)).toBeNull()
  })

  test('a step that is not there starts at the first', () => {
    expect(findStepIndex(steps, 'check')).toBe(2)
    expect(findStepIndex(steps, 'gone')).toBe(0)
    expect(findStepIndex(steps, undefined)).toBe(0)
  })
})

describe('pulling the tray away', () => {
  test('a slow short pull keeps it, a long one closes it', () => {
    expect(
      isPulledAway({ movedDown: 40, downSpeed: 0.1, trayHeight: 300 }),
    ).toBe(false)
    expect(
      isPulledAway({ movedDown: 120, downSpeed: 0.1, trayHeight: 300 }),
    ).toBe(true)
  })

  test('a quick flick closes it, a trembling finger does not', () => {
    expect(isPulledAway({ movedDown: 40, downSpeed: 1, trayHeight: 300 })).toBe(
      true,
    )
    expect(isPulledAway({ movedDown: 5, downSpeed: 1, trayHeight: 300 })).toBe(
      false,
    )
  })

  test('up it moves less than the finger, however far that goes', () => {
    expect(readTrayShift(80)).toBe(80)
    expect(readTrayShift(-20)).toBeGreaterThan(-20)
    expect(readTrayShift(-2000)).toBeGreaterThan(-30)
  })
})
