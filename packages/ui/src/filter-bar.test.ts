import { expect, test } from 'vitest'

import {
  chooseOption,
  type Filter,
  joinLabels,
  listFiltersToAdd,
  listPhrases,
  removeFilter,
  removeOptionalFilters,
} from './filter-bar-rules'

const month: Filter = {
  id: 'month',
  label: 'Month',
  lead: 'in',
  required: true,
  options: [
    { value: 'march', label: 'March' },
    { value: 'april', label: 'April' },
  ],
}

const type: Filter = {
  id: 'type',
  label: 'Type',
  lead: 'that are',
  multiple: true,
  options: [
    { value: 'travel', label: 'Travel' },
    { value: 'food', label: 'Food' },
  ],
}

const payer: Filter = {
  id: 'payer',
  label: 'Paid by',
  lead: 'paid by',
  options: [{ value: 'dana', label: 'Dana' }],
}

const filters = [month, type, payer]

function writeOr(earlier: string, last: string) {
  return `${earlier} or ${last}`
}

function readIds(listed: readonly Filter[]) {
  return listed.map(function readId(filter) {
    return filter.id
  })
}

test('the sentence keeps its order, whatever was chosen first', function keepsOrder() {
  const phrases = listPhrases(filters, { payer: ['dana'], month: ['march'] })

  const writtenIds = phrases.map(function readId(phrase) {
    return phrase.filter.id
  })

  expect(writtenIds).toEqual(['month', 'payer'])
})

test('a filter without a choice waits to be added', function waitsToBeAdded() {
  const filtersToAdd = listFiltersToAdd(filters, { month: ['march'], type: [] })

  expect(readIds(filtersToAdd)).toEqual(['type', 'payer'])
})

test('a choice the filter no longer offers leaves the sentence', function leavesOldChoice() {
  const phrases = listPhrases(filters, { type: ['tools'] })
  const filtersToAdd = listFiltersToAdd(filters, { type: ['tools'] })

  expect(phrases).toEqual([])
  expect(readIds(filtersToAdd)).toContain('type')
})

test('a new choice takes the place of the old one', function replacesChoice() {
  const nextChoices = chooseOption({ month: ['march'] }, month, 'april')

  expect(nextChoices).toEqual({ month: ['april'] })
})

test('a filter with several choices adds and takes away one', function addsAndTakesAway() {
  const both = chooseOption({ type: ['travel'] }, type, 'food')
  const onlyFood = chooseOption(both, type, 'travel')

  expect(both).toEqual({ type: ['travel', 'food'] })
  expect(onlyFood).toEqual({ type: ['food'] })
})

test('taking the last choice away removes the filter', function removesEmptyFilter() {
  const nextChoices = chooseOption({ type: ['food'] }, type, 'food')

  expect(nextChoices).toEqual({})
})

test('a required filter keeps its last choice', function keepsLastChoice() {
  const requiredType = { ...type, required: true }
  const nextChoices = chooseOption({ type: ['food'] }, requiredType, 'food')

  expect(nextChoices).toEqual({ type: ['food'] })
})

test('removing one filter leaves the others', function removesOne() {
  const nextChoices = removeFilter(
    { month: ['march'], payer: ['dana'] },
    'payer',
  )

  expect(nextChoices).toEqual({ month: ['march'] })
})

test('clearing keeps the required filters', function clearsOptional() {
  const nextChoices = removeOptionalFilters(filters, {
    month: ['march'],
    type: ['food'],
    payer: ['dana'],
  })

  expect(nextChoices).toEqual({ month: ['march'] })
})

test('several choices read like a sentence', function readsLikeASentence() {
  expect(joinLabels(['Travel'], writeOr)).toBe('Travel')
  expect(joinLabels(['Travel', 'Food'], writeOr)).toBe('Travel or Food')
  expect(joinLabels(['Travel', 'Food', 'Tools'], writeOr)).toBe(
    'Travel, Food or Tools',
  )
})
