import { describe, expect, test } from 'vitest'

import {
  countFittingChips,
  findOptions,
  groupOptions,
  hasEveryOption,
  toggleEveryOption,
  toggleOption,
} from './multi-select-rules'

const toppings = [
  { value: 'basil', label: 'Basil', group: 'Fresh' },
  { value: 'jalapeno', label: 'Jalapeño', group: 'Hot' },
  { value: 'rocket', label: 'Rocket', group: 'Fresh' },
  { value: 'truffle', label: 'Truffle', group: 'Fresh', disabled: true },
]

const row = { unmeasuredCount: 0, fieldWidth: 200, gap: 10, foldedWidth: 30 }

describe('the chips in the field', function describeChips() {
  test('all stand there when they fit exactly', function fitAll() {
    expect(countFittingChips({ ...row, chipWidths: [95, 95] })).toBe(2)
  })

  test('leave room for the "+3" that stands for the rest', function leaveRoom() {
    expect(countFittingChips({ ...row, chipWidths: [80, 80, 80] })).toBe(1)
    expect(countFittingChips({ ...row, chipWidths: [75, 75, 80] })).toBe(2)
  })

  test('also leave room for the ones that were not measured', function leaveMore() {
    const chips = { ...row, chipWidths: [95, 95], unmeasuredCount: 4 }

    expect(countFittingChips(chips)).toBe(1)
  })

  test('all fold when the first one is too long', function foldAll() {
    expect(countFittingChips({ ...row, chipWidths: [400, 20] })).toBe(0)
  })
})

describe('choosing several', function describeChoosing() {
  test('keeps the order of the list, not of the presses', function keepOrder() {
    expect(toggleOption(['rocket'], 'basil', toppings)).toEqual([
      'basil',
      'rocket',
    ])
  })

  test('takes a chosen one back', function takeBack() {
    expect(toggleOption(['basil', 'rocket'], 'basil', toppings)).toEqual([
      'rocket',
    ])
  })

  test('keeps a value that is no longer on the list', function keepUnlisted() {
    expect(toggleOption(['anchovy'], 'basil', toppings)).toEqual([
      'basil',
      'anchovy',
    ])
  })
})

describe('select all', function describeSelectAll() {
  test('leaves out what can not be chosen', function leaveOutBlocked() {
    const everyValue = ['basil', 'jalapeno', 'rocket']

    expect(toggleEveryOption([], toppings, toppings)).toEqual(everyValue)
    expect(hasEveryOption(everyValue, toppings)).toBe(true)
  })

  test('only touches what the search found', function touchFound() {
    const hotOptions = findOptions(toppings, 'jalapeno')

    expect(toggleEveryOption(['basil'], hotOptions, toppings)).toEqual([
      'basil',
      'jalapeno',
    ])
  })

  test('takes everything back when all are chosen', function clearAll() {
    const chosenValues = ['basil', 'jalapeno', 'rocket', 'truffle']

    expect(toggleEveryOption(chosenValues, toppings, toppings)).toEqual([
      'truffle',
    ])
  })
})

describe('the list', function describeList() {
  test('finds words without their accents', function findAccents() {
    const foundOptions = findOptions(toppings, 'pen')

    expect(foundOptions).toHaveLength(1)
    expect(foundOptions[0]?.value).toBe('jalapeno')
  })

  test('shows each group once, in the order of the options', function groupOnce() {
    const titles = groupOptions(toppings).map(function toTitle(group) {
      return group.title
    })

    expect(titles).toEqual(['Fresh', 'Hot'])
  })
})
