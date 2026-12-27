import { describe, expect, test } from 'vitest'

import {
  isDifferent,
  measureColumns,
  scrollToColumn,
} from './plan-comparison-rules'

describe('columns', function describeColumns() {
  test('all plans share the room when it is wide enough', function run() {
    const columns = measureColumns(640, 3)

    expect(columns.isSwiped).toBe(false)
    expect(columns.featureWidth + columns.planWidth * 3).toBe(640)
  })

  test('on a phone two whole plans fit, never a cut one', function run() {
    const { featureWidth, planWidth, isSwiped } = measureColumns(260, 3)
    const plansInView = (260 - featureWidth) / planWidth

    expect(isSwiped).toBe(true)
    expect(plansInView).toBeCloseTo(2)
  })

  test('at least one plan fits on the narrowest place', function run() {
    const { featureWidth, planWidth } = measureColumns(190, 4)

    expect(featureWidth + planWidth).toBe(190)
  })
})

describe('only differences', function describeDifferences() {
  test('a row that says the same for every plan is no difference', function run() {
    expect(isDifferent({ name: 'Search', values: [true, true] })).toBe(false)
    expect(isDifferent({ name: 'Files', values: ['5 GB', '5 GB'] })).toBe(false)
  })

  test('one other value is a difference', function run() {
    expect(isDifferent({ name: 'Files', values: ['5 GB', true] })).toBe(true)
    expect(isDifferent({ name: 'Help', values: [true, true, false] })).toBe(
      true,
    )
  })
})

describe('bringing a chosen plan into view', function describeScrolling() {
  test('scrolls only as far as it has to', function run() {
    const room = { planWidth: 80, roomWidth: 184 }

    expect(scrollToColumn({ ...room, planIndex: 2, scrolled: 0 })).toBe(56)
    expect(scrollToColumn({ ...room, planIndex: 0, scrolled: 56 })).toBe(0)
    expect(scrollToColumn({ ...room, planIndex: 1, scrolled: 56 })).toBe(56)
  })
})
