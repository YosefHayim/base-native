import { describe, expect, test } from 'vitest'

import { pickPlanPrice, type PricingPlan } from './marketing-pricing-sections'

function makePlan(): PricingPlan {
  return {
    actionLabel: 'Choose Studio',
    description: 'For a small design team.',
    features: ['Ten projects', 'Priority support'],
    id: 'studio',
    monthlyPrice: '$24',
    name: 'Studio',
    yearlyPrice: '$19',
  }
}

function returnsTheMonthlyPrice() {
  const plan = makePlan()

  const price = pickPlanPrice(plan, 'monthly')

  expect(price).toBe('$24')
}

function returnsTheYearlyPrice() {
  const plan = makePlan()

  const price = pickPlanPrice(plan, 'yearly')

  expect(price).toBe('$19')
}

function describesPickPlanPrice() {
  test('returns the monthly price for a monthly term', returnsTheMonthlyPrice)
  test('returns the yearly price for a yearly term', returnsTheYearlyPrice)
}

describe('pickPlanPrice', describesPickPlanPrice)
