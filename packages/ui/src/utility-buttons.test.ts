import { describe, expect, test } from 'vitest'

import { theme } from './theme'
import {
  pickUtilityButtonColors,
  pickUtilityCloseColors,
  readUtilitySide,
} from './utility-buttons'

function paintsTheSecondaryAction() {
  const colors = pickUtilityButtonColors('secondary', theme)

  expect(colors).toEqual({
    plate: theme.background,
    border: theme.border,
    ink: theme.foreground,
  })
}

function paintsTheTertiaryAction() {
  const colors = pickUtilityButtonColors('tertiary', theme)

  expect(colors).toEqual({
    plate: theme.transparent,
    border: theme.transparent,
    ink: theme.foreground,
  })
}

function paintsTheLightCloseButton() {
  const colors = pickUtilityCloseColors('light')

  expect(colors).toEqual({
    plate: '#ffffff',
    border: '#ffffff',
    ink: '#171717',
  })
}

function paintsTheDarkCloseButton() {
  const colors = pickUtilityCloseColors('dark')

  expect(colors).toEqual({
    plate: '#18181b',
    border: '#18181b',
    ink: '#ffffff',
  })
}

function returnsTheExtraSmallSide() {
  expect(readUtilitySide('extraSmall', theme)).toBe(24)
}

function returnsTheSmallSide() {
  expect(readUtilitySide('small', theme)).toBe(32)
}

function returnsTheMediumSide() {
  expect(readUtilitySide('medium', theme)).toBe(36)
}

function returnsTheLargeSide() {
  expect(readUtilitySide('large', theme)).toBe(40)
}

function describePickUtilityButtonColors() {
  test(
    'paints a bordered plate for the secondary action',
    paintsTheSecondaryAction,
  )
  test(
    'paints a transparent plate for the tertiary action',
    paintsTheTertiaryAction,
  )
}

function describePickUtilityCloseColors() {
  test('paints a light plate with dark ink', paintsTheLightCloseButton)
  test('paints a dark plate with light ink', paintsTheDarkCloseButton)
}

function describeReadUtilitySide() {
  test('returns 24 pixels for the extra small size', returnsTheExtraSmallSide)
  test('returns 32 pixels for the small size', returnsTheSmallSide)
  test('returns 36 pixels for the medium size', returnsTheMediumSide)
  test('returns 40 pixels for the large size', returnsTheLargeSide)
}

describe('pickUtilityButtonColors', describePickUtilityButtonColors)
describe('pickUtilityCloseColors', describePickUtilityCloseColors)
describe('readUtilitySide', describeReadUtilitySide)
