import { describe, expect, test } from 'vitest'

import {
  describeSplitSize,
  readKeyPercent,
  readPressPercent,
} from './resizable-steps'

const reach = { percent: 50, smallest: 20, largest: 75 }

describe('moving a split without dragging', function describeSplitSteps() {
  test('the arrow keys move the line the way they point', function moveAcross() {
    const across = {
      reach,
      orientation: 'horizontal',
      isRightToLeft: false,
    } as const

    expect(readKeyPercent({ ...across, key: 'ArrowRight' })).toBe(60)
    expect(readKeyPercent({ ...across, key: 'ArrowLeft' })).toBe(40)
    expect(readKeyPercent({ ...across, key: 'ArrowDown' })).toBeNull()
  })

  test('from right to left the first panel grows to the left', function moveTurned() {
    const turned = {
      reach,
      orientation: 'horizontal',
      isRightToLeft: true,
    } as const

    expect(readKeyPercent({ ...turned, key: 'ArrowLeft' })).toBe(60)
    expect(readKeyPercent({ ...turned, key: 'ArrowRight' })).toBe(40)
  })

  test('panels below each other follow up and down', function moveDown() {
    const down = {
      reach,
      orientation: 'vertical',
      isRightToLeft: true,
    } as const

    expect(readKeyPercent({ ...down, key: 'ArrowDown' })).toBe(60)
    expect(readKeyPercent({ ...down, key: 'ArrowUp' })).toBe(40)
    expect(readKeyPercent({ ...down, key: 'ArrowLeft' })).toBeNull()
  })

  test('Home and End go to the smallest and the largest size', function goToTheEnds() {
    const across = {
      reach,
      orientation: 'horizontal',
      isRightToLeft: false,
    } as const

    expect(readKeyPercent({ ...across, key: 'Home' })).toBe(20)
    expect(readKeyPercent({ ...across, key: 'End' })).toBe(75)
  })

  // An iPhone would say 55% for 50 between 20 and 75.
  test('a phone says the size as it is seen', function sayTheSize() {
    expect(describeSplitSize(reach, 'ios')).toEqual({ 'aria-valuetext': '50%' })
    expect(describeSplitSize(reach, 'web')).toEqual({
      'aria-valuemax': 75,
      'aria-valuemin': 20,
      'aria-valuenow': 50,
    })
  })

  test('presses go on at the smallest size after the largest', function pressAround() {
    expect(readPressPercent(reach)).toBe(60)
    expect(readPressPercent({ ...reach, percent: 75 })).toBe(20)
  })
})
