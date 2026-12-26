import { describe, expect, test } from 'vitest'

import { defaultSettings, findAdjustedBrand } from './settings'

function saysWhenWhiteIsChanged() {
  const adjustedBrand = findAdjustedBrand({
    ...defaultSettings,
    brand: '#ffffff',
  })

  expect(adjustedBrand?.page).toBe('light')
  expect(adjustedBrand?.color).not.toBe('#ffffff')
}

function saysWhenBlackIsChangedInDark() {
  const adjustedBrand = findAdjustedBrand({
    ...defaultSettings,
    brand: '#000000',
  })

  expect(adjustedBrand?.page).toBe('dark')
  expect(adjustedBrand?.color).not.toBe('#000000')
}

function staysQuietWhenTheColorIsUsedAsItIs() {
  const blueSettings = { ...defaultSettings, brand: '#2563eb' }
  const blackOnLight = {
    ...defaultSettings,
    brand: '#000000',
    colorMode: 'light',
  } as const

  expect(findAdjustedBrand(blueSettings)).toBeNull()
  expect(findAdjustedBrand(blackOnLight)).toBeNull()
}

describe('a brand close to the page color', function describeAdjustedBrand() {
  test('says that white is changed on a light page', saysWhenWhiteIsChanged)
  test('says that black is changed in dark', saysWhenBlackIsChangedInDark)
  test(
    'says nothing when buttons have exactly the chosen color',
    staysQuietWhenTheColorIsUsedAsItIs,
  )
})
