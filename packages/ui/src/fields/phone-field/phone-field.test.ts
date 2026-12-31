import { describe, expect, test } from 'vitest'

import { listFlagCodes } from '../icons/flag'
import { PHONE_COUNTRIES } from './phone-field-countries'
import {
  findPhoneCountry,
  formatPhoneDigits,
  readPhoneValue,
  searchPhoneCountries,
  typePhone,
  writePhoneValue,
} from './phone-field-rules'
import { PHONE_SHAPES } from './phone-field-shapes'

const germany = findPhoneCountry('DE')
const unitedStates = findPhoneCountry('US')

function paste(pasted: string, countryCode: string) {
  const typed = { text: pasted, caret: pasted.length, previousText: '' }
  const phone = typePhone(typed, findPhoneCountry(countryCode))

  return `${phone.country.code} ${phone.text}`
}

// The caret is written as | in these texts.
function change(before: string, after: string, countryCode: string) {
  const caret = after.indexOf('|')
  const text = after.slice(0, caret) + after.slice(caret + 1)
  const typed = { text, caret, previousText: before }
  const phone = typePhone(typed, findPhoneCountry(countryCode))

  return `${phone.text.slice(0, phone.caret)}|${phone.text.slice(phone.caret)}`
}

test('no country is there twice, and the common ones have a flag', function hasCountries() {
  const codes = PHONE_COUNTRIES.map(function readCode(country) {
    return country.code
  })
  const commonCodes = Object.keys(PHONE_SHAPES)
  const missingFlags = commonCodes.filter(function hasNoFlag(code) {
    return listFlagCodes().includes(code) == false
  })

  expect(new Set(codes).size).toBe(codes.length)
  expect(commonCodes.length).toBeGreaterThanOrEqual(40)
  expect(missingFlags).toEqual([])
})

describe('grouping', function describeGrouping() {
  test('follows the country', function followsCountry() {
    expect(paste('2015550123', 'US')).toBe('US (201) 555-0123')
    expect(paste('15112345678', 'DE')).toBe('DE 1511 2345678')
    expect(paste('612345678', 'FR')).toBe('FR 6 12 34 56 78')
    expect(paste('7400123456', 'GB')).toBe('GB 7400 123456')
    expect(paste('501234567', 'IL')).toBe('IL 50-123-4567')
    expect(paste('11987654321', 'BR')).toBe('BR (11) 98765-4321')
    expect(paste('1133334444', 'BR')).toBe('BR (11) 3333-4444')
  })

  // The expected texts are Google's own grouping of these numbers.
  test('knows a mobile from a landline', function knowsLandlines() {
    expect(paste('16012345678', 'DE')).toBe('DE 160 12345678')
    expect(paste('3012345678', 'DE')).toBe('DE 30 12345678')
    expect(paste('9876543210', 'IN')).toBe('IN 98765 43210')
    expect(paste('2212345678', 'IN')).toBe('IN 22 1234 5678')
    expect(paste('6912345678', 'GR')).toBe('GR 691 234 5678')
    expect(paste('2101234567', 'GR')).toBe('GR 21 0123 4567')
  })

  test('follows how long the number is', function followsLength() {
    expect(paste('123456789', 'MY')).toBe('MY 12-345 6789')
    expect(paste('1112345678', 'MY')).toBe('MY 11-1234 5678')
  })

  test('is in plain groups for a country without its own', function groupsPlainly() {
    expect(paste('6612345', 'IS')).toBe('IS 661 2345')
  })
})

describe('a pasted number', function describePaste() {
  test('brings its country', function bringsCountry() {
    expect(paste('+49 151 12345678', 'US')).toBe('DE 1511 2345678')
    expect(paste('0033 6 12 34 56 78', 'US')).toBe('FR 6 12 34 56 78')
    expect(paste('+972 50-123-4567', 'US')).toBe('IL 50-123-4567')
  })

  test('has a zero too many inside the brackets', function dropsZero() {
    expect(paste('+49 (0)151 12345678', 'US')).toBe('DE 1511 2345678')
  })

  test('tells countries with the same code apart', function sharesCode() {
    expect(paste('+1 416 555 0123', 'DE')).toBe('CA (416) 555-0123')
    expect(paste('+1 212 555 0123', 'CA')).toBe('US (212) 555-0123')
    expect(paste('+7 701 234 5678', 'DE')).toBe('KZ 701 234 5678')
    expect(paste('+44 7400 123456', 'DE')).toBe('GB 7400 123456')
  })
})

describe('the first zero', function describeTrunk() {
  test('is left out, because nobody abroad dials it', function leavesOut() {
    expect(paste('0151 12345678', 'DE')).toBe('DE 1511 2345678')
    expect(paste('8 912 345-67-89', 'RU')).toBe('RU 912 345-67-89')
    expect(paste('812 345-67-89', 'RU')).toBe('RU 812 345-67-89')
    expect(paste('0912345678', 'SY')).toBe('SY 912 345 678')
    expect(paste('80 29 123 45 67', 'BY')).toBe('BY 291 234 567')
  })

  test('stays in Italy, where it is part of the number', function staysInItaly() {
    expect(paste('0612345678', 'IT')).toBe('IT 06 1234 5678')
  })
})

describe('typing', function describeTyping() {
  test('keeps the caret behind the typed digit', function keepsCaret() {
    expect(change('(201) 555-012', '(201) 9|555-012', 'US')).toBe(
      '(201) 9|55-5012',
    )
  })

  test('deletes the digit before a deleted sign', function deletesDigit() {
    expect(change('(201) 555', '(201)|555', 'US')).toBe('(20|5) 55')
  })

  test('starting with + waits for the code', function waitsForCode() {
    expect(change('', '+|', 'US')).toBe('+|')
    expect(change('+', '+4|', 'US')).toBe('+4|')
    expect(paste('+4', 'US')).toBe('US +4')
    expect(paste('+49', 'US')).toBe('DE ')
  })

  test('stops after 15 digits with the code', function stops() {
    expect(change('1511 23456789', '1511 234567890|', 'DE')).toBe(
      '1511 234567890|',
    )
    expect(change('1511 234567890', '1511 2345678901|', 'DE')).toBe(
      '1511 234567890|',
    )
  })
})

test('the value goes in and comes out the same', function keepsValue() {
  const phone = readPhoneValue('+4915112345678', unitedStates)

  expect(phone).toEqual({ country: germany, digits: '15112345678' })
  expect(writePhoneValue(phone)).toBe('+4915112345678')
  expect(formatPhoneDigits(phone)).toBe('1511 2345678')
  expect(writePhoneValue({ country: germany, digits: '' })).toBe('')
})

test('the countries are found by name, code and number', function searches() {
  function findNames(search: string) {
    return searchPhoneCountries(PHONE_COUNTRIES, search).map(
      function readName(country) {
        return country.name
      },
    )
  }

  expect(findNames('turk')).toEqual([
    'Türkiye',
    'Turkmenistan',
    'Turks and Caicos Islands',
  ])
  expect(findNames('+49')).toEqual(['Germany'])
  expect(findNames('de')[0]).toBe('Denmark')
  expect(findNames('il')[0]).toBe('Israel')
  expect(findNames('zzz')).toEqual([])
})
