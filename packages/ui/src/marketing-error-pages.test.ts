import { describe, expect, test } from 'vitest'

import {
  type MarketingErrorVariant,
  readErrorLayout,
} from './marketing-error-pages'

const variants: readonly MarketingErrorVariant[] = [
  'notFound',
  'search',
  'forbidden',
  'serverError',
  'maintenance',
  'offline',
  'expired',
  'rateLimited',
  'paymentFailed',
  'unknown',
]

function returnsSplitLayoutForAccountPages() {
  expect(readErrorLayout('forbidden')).toBe('split')
  expect(readErrorLayout('paymentFailed')).toBe('split')
}

function returnsCardLayoutForServicePages() {
  expect(readErrorLayout('maintenance')).toBe('card')
  expect(readErrorLayout('expired')).toBe('card')
  expect(readErrorLayout('rateLimited')).toBe('card')
}

function returnsCenteredLayoutForRoutePages() {
  expect(readErrorLayout('notFound')).toBe('centered')
  expect(readErrorLayout('search')).toBe('centered')
  expect(readErrorLayout('serverError')).toBe('centered')
  expect(readErrorLayout('offline')).toBe('centered')
  expect(readErrorLayout('unknown')).toBe('centered')
}

function assignsEveryVariantALayout() {
  const layouts = variants.map(readErrorLayout)

  expect(layouts).toEqual([
    'centered',
    'centered',
    'split',
    'centered',
    'card',
    'centered',
    'card',
    'card',
    'split',
    'centered',
  ])
}

function describeReadErrorLayout() {
  test(
    'uses a split layout for account pages',
    returnsSplitLayoutForAccountPages,
  )
  test('uses a card layout for service pages', returnsCardLayoutForServicePages)
  test(
    'uses a centered layout for route pages',
    returnsCenteredLayoutForRoutePages,
  )
  test('assigns a layout to all ten variants', assignsEveryVariantALayout)
}

describe('readErrorLayout', describeReadErrorLayout)
