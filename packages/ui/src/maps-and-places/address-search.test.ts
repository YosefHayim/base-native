import { describe, expect, test } from 'vitest'

import {
  type AddressField,
  EMPTY_ADDRESS,
  ENGLISH_UNIT_WORDS,
  fillAddress,
  listMissingParts,
  readNextRow,
  splitTypedUnit,
} from './address-search-rules'

const unitWords = ['apt', 'floor']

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

  test.each([
    // Typed address, what is searched for, the apartment.
    ['350 5th Ave Suite 3300, New York', '350 5th Ave, New York', 'Suite 3300'],
    ['1600 Amphitheatre Pkwy #200', '1600 Amphitheatre Pkwy', '#200'],
    ['12 Carter St Apt B Portland', '12 Carter St Portland', 'Apt B'],
    ['221 Baker St, Flat 2B, London', '221 Baker St, London', 'Flat 2B'],
    ['45 George St Unit 7 Sydney', '45 George St Sydney', 'Unit 7'],
    ['99 Rideau St, apt. 12, Ottawa', '99 Rideau St, Ottawa', 'apt. 12'],
    ['14 Main St Ste. E', '14 Main St', 'Ste. E'],
    ['31 MG Road, flat 5, Pune', '31 MG Road, Pune', 'flat 5'],
  ])('is found in %s', function findsUnit(typedWords, search, unit) {
    expect(splitTypedUnit(typedWords, ENGLISH_UNIT_WORDS)).toEqual({
      search,
      unit,
    })
  })

  test.each([
    '12 Flat Rock Rd, Hendersonville',
    '12 Rue Ste Anne, Québec',
    '7 Rue Sainte-Catherine, Montréal',
    '240 Flat Shoals Ave SE, Atlanta',
    '18 Unit Street, Bilston',
    '9 Suite Lane, Dallas',
    'Unter den Linden 77, Berlin',
    'Calle 100 #8A-55, Bogotá',
    'Via Roma 12, Torino',
    'Dizengoff 99, Tel Aviv',
    '3 Chome-1-1 Marunouchi, Tokyo',
    'Flat 3, 12 Carter St, Leeds',
  ])('is not made out of a street: %s', function keepsStreet(typedWords) {
    expect(splitTypedUnit(typedWords, ENGLISH_UNIT_WORDS)).toEqual({
      search: typedWords,
      unit: '',
    })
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
