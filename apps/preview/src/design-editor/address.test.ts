import { describe, expect, test } from 'vitest'

import { readDesignAddress, writeDesignAddress } from './address'
import { type DesignSettings, defaultSettings } from './settings'

const sharedSettings: DesignSettings = {
  brand: '#9f1239',
  corners: 'round',
  density: 'compact',
  colorMode: 'dark',
  font: 'Georgia',
  shadows: 'deep',
  people: 'ink',
  entrance: 'pop',
  numbers: 'roll',
  selection: 'classic',
  speed: 'calm',
  language: 'german',
  vibration: 'on',
}

function opensTheSameDesign() {
  const address = writeDesignAddress(sharedSettings)

  expect(address).toEqual({
    brand: '9f1239',
    corners: 'round',
    density: 'compact',
    mode: 'dark',
    font: 'Georgia',
    shadows: 'deep',
    people: 'ink',
    entrance: 'pop',
    numbers: 'roll',
    selection: 'classic',
    speed: 'calm',
    language: 'german',
    vibration: 'on',
  })
  expect(readDesignAddress(address)).toEqual(sharedSettings)
}

function keepsThePlainAddressForTheDefaultDesign() {
  expect(writeDesignAddress(defaultSettings)).toEqual({})
  expect(readDesignAddress({})).toEqual(defaultSettings)
}

function readsAColorTypedByHand() {
  expect(readDesignAddress({ brand: '#2563EB' }).brand).toBe('#2563eb')
}

function fallsBackToTheDefault() {
  const wrongAddress = {
    brand: 'nope',
    corners: 'bananas',
    density: ['roomy', 'compact'],
    mode: 'DARK',
  }

  expect(readDesignAddress(wrongAddress)).toEqual(defaultSettings)
}

function keepsTheRightWords() {
  const settings = readDesignAddress({ brand: '12345', corners: 'square' })

  expect(settings).toEqual({ ...defaultSettings, corners: 'square' })
}

describe('design in the address', function describeDesignAddress() {
  test('a shared address opens the same design', opensTheSameDesign)
  test(
    'the default design leaves the address plain',
    keepsThePlainAddressForTheDefaultDesign,
  )
  test('a color is read with # and in capitals', readsAColorTypedByHand)
  test('a wrong address gives the default design', fallsBackToTheDefault)
  test('one wrong word does not undo the right ones', keepsTheRightWords)
})
