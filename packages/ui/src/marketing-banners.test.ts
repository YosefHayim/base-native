import { describe, expect, test } from 'vitest'

import { formatCountdownValue, pickBannerPalette } from './marketing-banners'
import { theme } from './theme'

function returnsTheDefaultPalette() {
  const palette = pickBannerPalette('default', theme)

  expect(palette).toEqual({
    actionLabel: theme.primaryForeground,
    actionPlate: theme.primary,
    eyebrow: theme.primaryInk,
    outline: theme.border,
    plate: theme.card,
    quietLabel: theme.secondaryForeground,
    quietOutline: theme.border,
    quietPlate: theme.secondary,
    supporting: theme.mutedForeground,
    title: theme.foreground,
  })
}

function returnsTheBrandPalette() {
  const palette = pickBannerPalette('brand', theme)

  expect(palette).toEqual({
    actionLabel: theme.primaryInk,
    actionPlate: theme.background,
    eyebrow: theme.primaryForeground,
    outline: theme.transparent,
    plate: theme.primary,
    quietLabel: theme.primaryForeground,
    quietOutline: theme.primaryForeground,
    quietPlate: theme.transparent,
    supporting: theme.primaryForeground,
    title: theme.primaryForeground,
  })
}

function padsSingleDigitCountdownValues() {
  const formatted = formatCountdownValue(7)

  expect(formatted).toBe('07')
}

function padsZeroCountdownValues() {
  const formatted = formatCountdownValue(0)

  expect(formatted).toBe('00')
}

function keepsTwoDigitCountdownValues() {
  const formatted = formatCountdownValue(42)

  expect(formatted).toBe('42')
}

function keepsThreeDigitCountdownValues() {
  const formatted = formatCountdownValue(120)

  expect(formatted).toBe('120')
}

function describePickBannerPalette() {
  test('uses card colors for the default theme', returnsTheDefaultPalette)
  test('uses the primary plate for the brand theme', returnsTheBrandPalette)
}

function describeFormatCountdownValue() {
  test(
    'pads a single digit with a leading zero',
    padsSingleDigitCountdownValues,
  )
  test('pads zero with a leading zero', padsZeroCountdownValues)
  test('leaves a two digit value alone', keepsTwoDigitCountdownValues)
  test('leaves a three digit value alone', keepsThreeDigitCountdownValues)
}

describe('pickBannerPalette', describePickBannerPalette)
describe('formatCountdownValue', describeFormatCountdownValue)
