import { describe, expect, test } from 'vitest'

import { changePlan, findFiringOf, startPlan, writeDay } from './settings-rules'

const today = new Date(2027, 2, 12)

describe('the plan of the settings', () => {
  test('a yearly plan is free for seven days, and is paid after them', () => {
    const plan = startPlan('year', today)

    expect(plan.isFree).toBe(true)
    expect(writeDay(plan.nextPaymentOn)).toBe('19 March')
  })

  test('a monthly plan has no free days, and is paid again in a month', () => {
    const plan = startPlan('month', today)

    expect(plan.isFree).toBe(false)
    expect(writeDay(plan.nextPaymentOn)).toBe('12 April')
  })

  test('changing the plan keeps the free days', () => {
    const plan = changePlan(startPlan('year', today), 'month')

    expect(plan.period).toBe('month')
    expect(plan.isFree).toBe(true)
    expect(writeDay(plan.nextPaymentOn)).toBe('19 March')
  })
})

describe('where a notification leads', () => {
  test('news about a kiln leads to its firing', () => {
    expect(findFiringOf('cool')).toBe('1')
  })

  test('other news opens by itself', () => {
    expect(findFiringOf('paid')).toBeNull()
  })
})
