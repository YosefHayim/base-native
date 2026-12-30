import { createHash } from 'node:crypto'
import { describe, expect, test } from 'vitest'

import packageDetails from '../../package.json'
import { kitChoices } from './kit-choices.mjs'
import { readKitCode, settingsOfEmptyCode, writeKitCode } from './kit-code.mjs'

const shopKit = {
  settings: {
    ...settingsOfEmptyCode,
    brand: '#2563eb',
    corners: 'round',
    speed: 'calm',
    language: 'hebrew',
  },
  picks: ['button', 'cart-screen', 'checkout-screen'],
}

// Written by the first version. It must be read for as long as codes exist.
const SHOP_CODE = '1-2563eb-0113181acmcn-zh'

function writesTheSameCodeForever() {
  expect(writeKitCode(shopKit)).toBe(SHOP_CODE)
  expect(readKitCode(SHOP_CODE)).toEqual({ kit: shopKit, problem: null })
}

function keepsThePlaces() {
  const placesOfFirstVersion = kitChoices.slice(0, 447).join('\n')
  const fingerprint = createHash('sha256').update(placesOfFirstVersion)

  expect(fingerprint.digest('hex')).toBe(
    '01ecf1aa53caf47675f68a7e943f287fafa1c6ce145ba54eff49a5786439a6b0',
  )
  expect(new Set(kitChoices).size).toBe(kitChoices.length)
}

function hasAPlaceForEveryComponent() {
  const namesWithoutPlace = Object.keys(packageDetails.exports)
    // Parts belong to a component, and nobody picks them.
    .filter(function isNoPart(path) {
      return path.startsWith('./parts/') == false
    })
    .map(function readName(path) {
      return path.replace('./', '')
    })
    .filter(function hasNoPlace(name) {
      return kitChoices.includes(name) == false
    })

  // A new component? Add it to the end of kit-choices.mjs.
  expect(namesWithoutPlace).toEqual([])
}

function readsACodeOfEverything() {
  const picks = kitChoices.filter(function isPick(choice) {
    return choice.includes(':') == false
  })
  const code = writeKitCode({ settings: settingsOfEmptyCode, picks })

  expect(readKitCode(code).kit?.picks).toEqual(picks)
}

function ignoresCapitalsAndSpaces() {
  const typedCode = ` ${SHOP_CODE.toUpperCase()} `

  expect(readKitCode(typedCode).kit).toEqual(shopKit)
}

function refusesEveryWrongLetter() {
  for (const [position, letter] of [...SHOP_CODE].entries()) {
    const letters = [...SHOP_CODE]

    letters[position] = 'x'

    if (letter == 'x') {
      letters[position] = 'y'
    }

    const { kit, problem } = readKitCode(letters.join(''))

    expect(kit, `letter ${position + 1}`).toBeNull()
    expect(problem).toContain('typing mistake')
  }
}

function refusesLettersThatChangedPlaces() {
  const placesBeforeTheLast = [...SHOP_CODE].slice(0, -1).keys()

  for (const position of placesBeforeTheLast) {
    const letters = [...SHOP_CODE]
    const [first, second] = letters.slice(position, position + 2)

    letters[position] = second
    letters[position + 1] = first

    if (first != second) {
      expect(readKitCode(letters.join('')).kit).toBeNull()
    }
  }
}

function refusesHalfACode() {
  for (const halfCode of ['', '1', '1-', SHOP_CODE.slice(0, 12), 'button']) {
    expect(readKitCode(halfCode).problem).toContain('part of it is missing')
  }
}

function sendsANewerCodeToTheLatestVersion() {
  // "zz" is place 1023, far behind the last choice. The second code starts
  // with version 2 of the format.
  for (const newerCode of ['1-zz-z1', '2-01-f0']) {
    expect(readKitCode(newerCode).problem).toContain('touchmade@latest')
  }
}

function saysWhenNothingIsPicked() {
  const code = writeKitCode({ settings: shopKit.settings, picks: [] })

  expect(readKitCode(code).problem).toContain('Nothing is picked')
}

function refusesTheSameChoiceTwice() {
  const twice = writeKitCode({
    settings: settingsOfEmptyCode,
    picks: ['button', 'button'],
  })
  const twoCorners = writeKitCode({
    settings: { ...settingsOfEmptyCode, corners: 'round' },
    picks: ['button', 'corners:square'],
  })

  expect(readKitCode(twice).kit).toBeNull()
  expect(readKitCode(twoCorners).kit).toBeNull()
}

describe('kit code', function describeKitCode() {
  test('a code of the first version is still read', writesTheSameCodeForever)
  test('no choice moves to another place', keepsThePlaces)
  test('every component has a place', hasAPlaceForEveryComponent)
  test('everything can be picked at once', readsACodeOfEverything)
  test('capitals and spaces around it do no harm', ignoresCapitalsAndSpaces)
  test('one wrong letter anywhere is noticed', refusesEveryWrongLetter)
  test(
    'two letters in the wrong order are noticed',
    refusesLettersThatChangedPlaces,
  )
  test('half a code is noticed', refusesHalfACode)
  test(
    'a code from a newer version says how to go on',
    sendsANewerCodeToTheLatestVersion,
  )
  test('a code without a pick says so', saysWhenNothingIsPicked)
  test('a choice made twice is refused', refusesTheSameChoiceTwice)
})
