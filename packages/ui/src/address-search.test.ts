import { describe, expect, test } from 'vitest'

import {
  type AddressField,
  EMPTY_ADDRESS,
  fillAddress,
  listMissingParts,
  readNextRow,
  splitTypedUnit,
} from './address-search-rules'

const unitWords = ['apt', 'unit', 'floor']

describe('an apartment typed into the search', function describeUnit() {
  test('is kept, and the service gets only the street', function keepsUnit() {
    expect(splitTypedUnit('12 Carter St apt 4B', unitWords)).toEqual({
      search: '12 Carter St',
      unit: 'apt 4B',
    })
    expect(
      splitTypedUnit('12 Carter St, Apt. 4B, Portland', unitWords),
    ).toEqual({ search: '12 Carter St, Portland', unit: 'Apt. 4B' })
    expect(splitTypedUnit('12 Carter St #4B', unitWords)).toEqual({
      search: '12 Carter St',
      unit: '#4B',
    })
  })

  test('is not seen where there is none', function findsNoUnit() {
    expect(splitTypedUnit('  12  Carter St', unitWords)).toEqual({
      search: '12 Carter St',
      unit: '',
    })
    expect(splitTypedUnit('12 Carter St apt', unitWords).unit).toBe('')
    expect(splitTypedUnit('Floor Street 3', unitWords).unit).toBe('')
  })

  test('comes back into the fields, but never over a found one', function fillsUnit() {
    const street = '12 Carter Street'

    expect(fillAddress({ street }, 'apt 4B')).toEqual({
      ...EMPTY_ADDRESS,
      street,
      extra: 'apt 4B',
    })
    expect(fillAddress({ street, extra: 'Suite 2' }, 'apt 4B').extra).toBe(
      'Suite 2',
    )
  })
})

test('an address misses what is empty and not optional', function listsMissing() {
  const fields: AddressField[] = [
    { part: 'street', label: 'Street' },
    { part: 'extra', label: 'Apartment', optional: true },
    { part: 'city', label: 'City' },
  ]
  const address = { ...EMPTY_ADDRESS, street: '12 Carter Street', city: '  ' }

  expect(listMissingParts(address, fields)).toEqual(['city'])
})

test('the arrow keys walk from the field through the results and back', function walks() {
  expect(readNextRow(null, 1, 4)).toBe(0)
  expect(readNextRow(0, 1, 4)).toBe(1)
  expect(readNextRow(3, 1, 4)).toBe(3)
  expect(readNextRow(0, -1, 4)).toBeNull()
  expect(readNextRow(null, -1, 4)).toBeNull()
})
