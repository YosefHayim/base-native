import { describe, expect, test } from 'vitest'

import {
  type ColorChannels,
  formatColor,
  readRgbFromHsl,
} from './color-picker-logic'

function opaqueSample(): ColorChannels {
  return {
    red: 255,
    green: 0,
    blue: 15,
    hue: 262,
    saturation: 64,
    lightness: 59,
    alpha: 1,
  }
}

function translucentRed(): ColorChannels {
  return {
    red: 255,
    green: 0,
    blue: 0,
    hue: 0,
    saturation: 100,
    lightness: 50,
    alpha: 0.5,
  }
}

function returnsHexForOpaqueChannels() {
  const channels = opaqueSample()

  const colorText = formatColor(channels, 'hex')

  expect(colorText).toBe('#FF000F')
}

function returnsEightDigitHexWhenAlphaIsBelowOne() {
  const channels = translucentRed()

  const colorText = formatColor(channels, 'hex')

  expect(colorText).toBe('#FF000080')
}

function returnsRgbForOpaqueChannels() {
  const channels = opaqueSample()

  const colorText = formatColor(channels, 'rgb')

  expect(colorText).toBe('rgb(255, 0, 15)')
}

function returnsRgbaWhenAlphaIsBelowOne() {
  const channels = translucentRed()

  const colorText = formatColor(channels, 'rgb')

  expect(colorText).toBe('rgba(255, 0, 0, 0.5)')
}

function returnsHslForOpaqueChannels() {
  const channels = opaqueSample()

  const colorText = formatColor(channels, 'hsl')

  expect(colorText).toBe('hsl(262, 64%, 59%)')
}

function returnsHslaWhenAlphaIsBelowOne() {
  const channels = translucentRed()

  const colorText = formatColor(channels, 'hsl')

  expect(colorText).toBe('hsla(0, 100%, 50%, 0.5)')
}

function returnsNullWhenTheFormatIsUnknown() {
  const channels = opaqueSample()

  const colorText = formatColor(channels, 'hsb')

  expect(colorText).toBeNull()
}

function describeFormatColor() {
  test('returns a hex string for opaque channels', returnsHexForOpaqueChannels)
  test(
    'returns an eight digit hex when alpha is below one',
    returnsEightDigitHexWhenAlphaIsBelowOne,
  )
  test('returns an rgb string for opaque channels', returnsRgbForOpaqueChannels)
  test(
    'returns an rgba string when alpha is below one',
    returnsRgbaWhenAlphaIsBelowOne,
  )
  test('returns an hsl string for opaque channels', returnsHslForOpaqueChannels)
  test(
    'returns an hsla string when alpha is below one',
    returnsHslaWhenAlphaIsBelowOne,
  )
  test(
    'returns null when the format is unknown',
    returnsNullWhenTheFormatIsUnknown,
  )
}

function returnsRedAtHueZero() {
  const rgb = readRgbFromHsl(0, 100, 50)

  expect(rgb).toEqual({ red: 255, green: 0, blue: 0 })
}

function returnsOrangeAtHueThirty() {
  const rgb = readRgbFromHsl(30, 100, 50)

  expect(rgb).toEqual({ red: 255, green: 128, blue: 0 })
}

function returnsYellowAtHueSixty() {
  const rgb = readRgbFromHsl(60, 100, 50)

  expect(rgb).toEqual({ red: 255, green: 255, blue: 0 })
}

function returnsGreenAtHueOneTwenty() {
  const rgb = readRgbFromHsl(120, 100, 50)

  expect(rgb).toEqual({ red: 0, green: 255, blue: 0 })
}

function returnsCyanAtHueOneEighty() {
  const rgb = readRgbFromHsl(180, 100, 50)

  expect(rgb).toEqual({ red: 0, green: 255, blue: 255 })
}

function returnsBlueAtHueTwoForty() {
  const rgb = readRgbFromHsl(240, 100, 50)

  expect(rgb).toEqual({ red: 0, green: 0, blue: 255 })
}

function returnsMagentaAtHueThreeHundred() {
  const rgb = readRgbFromHsl(300, 100, 50)

  expect(rgb).toEqual({ red: 255, green: 0, blue: 255 })
}

function returnsRedAtTheEndOfTheCircle() {
  const rgb = readRgbFromHsl(360, 100, 50)

  expect(rgb).toEqual({ red: 255, green: 0, blue: 0 })
}

function returnsMagentaWhenTheHueIsBelowZero() {
  const rgb = readRgbFromHsl(-60, 100, 50)

  expect(rgb).toEqual({ red: 255, green: 0, blue: 255 })
}

function returnsGrayWhenSaturationIsZero() {
  const rgb = readRgbFromHsl(40, 0, 50)

  expect(rgb).toEqual({ red: 128, green: 128, blue: 128 })
}

function describeReadRgbFromHsl() {
  test('returns red at hue 0', returnsRedAtHueZero)
  test('returns orange at hue 30', returnsOrangeAtHueThirty)
  test('returns yellow at hue 60', returnsYellowAtHueSixty)
  test('returns green at hue 120', returnsGreenAtHueOneTwenty)
  test('returns cyan at hue 180', returnsCyanAtHueOneEighty)
  test('returns blue at hue 240', returnsBlueAtHueTwoForty)
  test('returns magenta at hue 300', returnsMagentaAtHueThreeHundred)
  test('returns red at the end of the circle', returnsRedAtTheEndOfTheCircle)
  test(
    'returns magenta when the hue is below zero',
    returnsMagentaWhenTheHueIsBelowZero,
  )
  test('returns gray when saturation is zero', returnsGrayWhenSaturationIsZero)
}

describe('formatColor', describeFormatColor)
describe('readRgbFromHsl', describeReadRgbFromHsl)
