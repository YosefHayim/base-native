import { describe, expect, test } from 'vitest'

import { pickShownGlow } from './social-button-glow'

const usualGlow = { opacity: 0.4, blur: 13, spread: 0 }

function keepsTheUsualGlow() {
  expect(pickShownGlow({}, usualGlow)).toEqual(usualGlow)
}

function changesOnlyWhatIsNamed() {
  expect(pickShownGlow({ spread: 4 }, usualGlow)).toEqual({
    opacity: 0.4,
    blur: 13,
    spread: 4,
  })
}

function keepsTheUsualForNoNumber() {
  const unknownGlow = { opacity: Number.NaN, blur: undefined }

  expect(pickShownGlow(unknownGlow, usualGlow)).toEqual(usualGlow)
}

function keepsALongGlowShort() {
  const longGlow = { opacity: 7, blur: 500, spread: Number.POSITIVE_INFINITY }

  expect(pickShownGlow(longGlow, usualGlow)).toEqual({
    opacity: 1,
    blur: 24,
    spread: 24,
  })
}

function keepsASharpEdge() {
  expect(pickShownGlow({ blur: 0, spread: 2 }, usualGlow)).toEqual({
    opacity: 0.4,
    blur: 0,
    spread: 2,
  })
}

describe('the glow of a waiting button', function describeGlow() {
  test('an app that names nothing keeps the usual glow', keepsTheUsualGlow)

  test('what the app leaves out stays as usual', changesOnlyWhatIsNamed)

  test('a value that is no number counts as left out', keepsTheUsualForNoNumber)

  test('a very large glow stops at 24', keepsALongGlowShort)

  test('without blur the light has a sharp edge', keepsASharpEdge)

  test.each([
    { name: 'the word none', askedGlow: 'none' as const },
    { name: 'no opacity', askedGlow: { opacity: 0 } },
    { name: 'less than no opacity', askedGlow: { opacity: -1 } },
    { name: 'no blur and no spread', askedGlow: { blur: 0, spread: 0 } },
    { name: 'a negative blur', askedGlow: { blur: -8 } },
  ])('$name turns it off', function turnsOff({ askedGlow }) {
    expect(pickShownGlow(askedGlow, usualGlow)).toBeNull()
  })
})
