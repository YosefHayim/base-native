import { describe, expect, test } from 'vitest'

import {
  pickNextCycle,
  pickPlanLayout,
  pickPlanPrice,
  pickVariantTone,
  readFeaturedPlan,
  type PricingPlan,
} from './marketing-pricing-pages'

const plans: readonly PricingPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    caption: 'One desk',
    monthlyPrice: '$0',
    annualPrice: '$0',
    period: 'forever',
    actionLabel: 'Start',
    bullets: [],
  },
  {
    id: 'studio',
    name: 'Studio',
    caption: 'Five desks',
    monthlyPrice: '$18',
    annualPrice: '$15',
    period: 'per seat / month',
    actionLabel: 'Choose',
    bullets: [],
  },
]

const studioPlan = plans[1]

function returnsTheMonthlyPrice() {
  if (studioPlan == null) {
    throw new Error('The test needs a Studio plan')
  }

  expect(pickPlanPrice(studioPlan, 'monthly')).toBe('$18')
}

function returnsTheAnnualPrice() {
  if (studioPlan == null) {
    throw new Error('The test needs a Studio plan')
  }

  expect(pickPlanPrice(studioPlan, 'annual')).toBe('$15')
}

function describePickPlanPrice() {
  test('returns the monthly price on a monthly cycle', returnsTheMonthlyPrice)
  test('returns the annual price on an annual cycle', returnsTheAnnualPrice)
}

describe('pickPlanPrice', describePickPlanPrice)

function movesFromMonthlyToAnnual() {
  expect(pickNextCycle('monthly')).toBe('annual')
}

function movesFromAnnualToMonthly() {
  expect(pickNextCycle('annual')).toBe('monthly')
}

function describePickNextCycle() {
  test('moves a monthly cycle to annual', movesFromMonthlyToAnnual)
  test('moves an annual cycle to monthly', movesFromAnnualToMonthly)
}

describe('pickNextCycle', describePickNextCycle)

function usesCompactCardsForTheComparison() {
  expect(pickPlanLayout('comparison')).toBe('compact')
}

function usesFeaturedCardsForTheBrandedPage() {
  expect(pickPlanLayout('branded')).toBe('featured')
}

function usesPlainCardsForTheSimplePage() {
  expect(pickPlanLayout('simple')).toBe('cards')
}

function describePickPlanLayout() {
  test(
    'uses compact cards for the comparison',
    usesCompactCardsForTheComparison,
  )
  test(
    'uses featured cards for the branded page',
    usesFeaturedCardsForTheBrandedPage,
  )
  test('uses plain cards for the simple page', usesPlainCardsForTheSimplePage)
}

describe('pickPlanLayout', describePickPlanLayout)

function givesThePaywallASoftTone() {
  expect(pickVariantTone('paywall')).toBe('soft')
}

function givesTheBrandedPageABrandTone() {
  expect(pickVariantTone('branded')).toBe('brand')
}

function givesTheSimplePageAPlainTone() {
  expect(pickVariantTone('simple')).toBe('plain')
}

function describePickVariantTone() {
  test('gives the paywall a soft tone', givesThePaywallASoftTone)
  test('gives the branded page a brand tone', givesTheBrandedPageABrandTone)
  test('gives the simple page a plain tone', givesTheSimplePageAPlainTone)
}

describe('pickVariantTone', describePickVariantTone)

function returnsTheNamedFeaturedPlan() {
  const featuredPlan = readFeaturedPlan(plans, 'studio')

  expect(featuredPlan.name).toBe('Studio')
}

function failsWhenTheFeaturedPlanIsMissing() {
  function readMissingPlan() {
    readFeaturedPlan(plans, 'missing')
  }

  expect(readMissingPlan).toThrow('Pricing pages need a featured plan')
}

function describeReadFeaturedPlan() {
  test('returns the plan with the matching id', returnsTheNamedFeaturedPlan)
  test(
    'fails when no plan has the featured id',
    failsWhenTheFeaturedPlanIsMissing,
  )
}

describe('readFeaturedPlan', describeReadFeaturedPlan)
