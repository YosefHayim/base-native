import { describe, expect, test } from 'vitest'

import { readThemeAddress, writeThemeAddress } from './address'
import { defaultSettings, type ThemeSettings } from './settings'

const sharedSettings: ThemeSettings = {
  brand: '#9f1239',
  corners: 'round',
  density: 'compact',
  colorMode: 'dark',
  font: 'Georgia',
  shadows: 'deep',
  entrance: 'pop',
  numbers: 'roll',
  selection: 'classic',
  speed: 'calm',
  language: 'german',
  vibration: 'on',
}

function opensTheSameTheme() {
  const address = writeThemeAddress(sharedSettings)

  expect(address).toEqual({
    brand: '9f1239',
    corners: 'round',
    density: 'compact',
    mode: 'dark',
    font: 'Georgia',
    shadows: 'deep',
    entrance: 'pop',
    numbers: 'roll',
    selection: 'classic',
    speed: 'calm',
    language: 'german',
    vibration: 'on',
  })
  expect(readThemeAddress(address)).toEqual(sharedSettings)
}

function keepsThePlainAddressForTheDefaultTheme() {
  expect(writeThemeAddress(defaultSettings)).toEqual({})
  expect(readThemeAddress({})).toEqual(defaultSettings)
}

function readsAColorTypedByHand() {
  expect(readThemeAddress({ brand: '#2563EB' }).brand).toBe('#2563eb')
}

function fallsBackToTheDefault() {
  const wrongAddress = {
    brand: 'nope',
    corners: 'bananas',
    density: ['roomy', 'compact'],
    mode: 'DARK',
  }

  expect(readThemeAddress(wrongAddress)).toEqual(defaultSettings)
}

function keepsTheRightWords() {
  const settings = readThemeAddress({ brand: '12345', corners: 'square' })

  expect(settings).toEqual({ ...defaultSettings, corners: 'square' })
}

describe('theme in the address', function describeThemeAddress() {
  test('a shared address opens the same theme', opensTheSameTheme)
  test(
    'the default theme leaves the address plain',
    keepsThePlainAddressForTheDefaultTheme,
  )
  test('a color is read with # and in capitals', readsAColorTypedByHand)
  test('a wrong address gives the default theme', fallsBackToTheDefault)
  test('one wrong word does not undo the right ones', keepsTheRightWords)
})
