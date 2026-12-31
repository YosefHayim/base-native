import { describe, expect, test } from 'vitest'

import {
  hasSameIds,
  keepOfferedIds,
  listReceivers,
  type PrivacyPurpose,
  switchPurpose,
} from '../privacy-choices-rules'

const purposes: PrivacyPurpose[] = [
  {
    id: 'orders',
    title: 'Take your orders',
    line: 'Your cart, your address and your payment',
    necessaryBecause: 'Without it we could not send you anything',
    sharedWith: ['Parcelry'],
  },
  {
    id: 'visits',
    title: 'Count visits',
    line: 'Which pages people open',
    sharedWith: ['Tallywell'],
  },
  {
    id: 'news',
    title: 'Write to you',
    line: 'One email a month',
    sharedWith: ['Tallywell', 'Postkin'],
  },
]

function saysWhoGetsSomething() {
  expect(listReceivers(purposes, [])).toEqual(['Parcelry'])
  expect(listReceivers(purposes, ['visits', 'news'])).toEqual([
    'Parcelry',
    'Tallywell',
    'Postkin',
  ])
}

function switchesOneAlone() {
  expect(switchPurpose(['visits'], 'news')).toEqual(['visits', 'news'])
  expect(switchPurpose(['visits', 'news'], 'visits')).toEqual(['news'])
}

function neverCountsTheNecessaryOnes() {
  expect(keepOfferedIds(purposes, ['orders', 'news', 'gone'])).toEqual(['news'])
}

function comparesInAnyOrder() {
  expect(hasSameIds(['visits', 'news'], ['news', 'visits'])).toBe(true)
  expect(hasSameIds(['visits'], ['visits', 'news'])).toBe(false)
  expect(hasSameIds(['visits'], ['news'])).toBe(false)
}

describe('privacy choices', function describePrivacyChoices() {
  test('every company is named once', saysWhoGetsSomething)
  test('a switch changes only its own purpose', switchesOneAlone)
  test('what is necessary is no yes', neverCountsTheNecessaryOnes)
  test('the same choice in another order is no change', comparesInAnyOrder)
})
