import { Platform } from 'react-native'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { readContrast } from './brand-colors'
import {
  createTheme,
  createThemeStyleSheet,
  readThemeColor,
  theme,
} from './theme'

function writesLightAndDarkColors() {
  const sheet = createThemeStyleSheet()

  expect(sheet).toContain(':root{')
  expect(sheet).toContain('--bn-background:#ffffff')
  expect(sheet).toContain(':root[data-theme=dark]{')
  expect(sheet).toContain('--bn-background:#09090b')
  expect(sheet).toContain('--bn-foreground:#fafafa')
  expect(sheet).toContain('--bn-codePlain:#000000')
  expect(sheet).toContain('--bn-codeKeyword:#AF00DB')
  expect(sheet).toContain('--bn-codePlain:#D4D4D4')
  expect(sheet).toContain('--bn-codeKeyword:#C586C0')
}

function followsTheReadersDevice() {
  const sheet = createThemeStyleSheet(createTheme(), 'system')

  expect(sheet).toContain('@media (prefers-color-scheme: dark)')
}

function staysLightWhenTheAppChoseLight() {
  const sheet = createThemeStyleSheet(createTheme(), 'light')

  expect(sheet).not.toContain('prefers-color-scheme')
}

function ignoresThePageWhenTheAppChose() {
  const lightSheet = createThemeStyleSheet(createTheme(), 'light')
  const darkSheet = createThemeStyleSheet(createTheme(), 'dark')

  expect(lightSheet).not.toContain(':root[data-theme=dark]')
  expect(darkSheet).toContain(':root,:root[data-theme]{--bn-background:#09090b')
}

function resolvesThemeTokens() {
  expect(readThemeColor('foreground', theme)).toBe(theme.foreground)
  expect(readThemeColor('destructive', theme)).toBe(theme.destructive)
}

function keepsLiteralColors() {
  expect(readThemeColor('#123456', theme)).toBe('#123456')
}

describe('createThemeStyleSheet', function describeCreateThemeStyleSheet() {
  test('writes light and dark colors', writesLightAndDarkColors)
  test('can follow the device into dark', followsTheReadersDevice)
  test('stays light when the app chose light', staysLightWhenTheAppChoseLight)
  test(
    'keeps the mode the app chose, whatever the page says',
    ignoresThePageWhenTheAppChose,
  )
})

describe('readThemeColor', function describeReadThemeColor() {
  test('resolves theme tokens', resolvesThemeTokens)
  test('keeps literal colors', keepsLiteralColors)
})

describe('a theme on a phone', function themeOnAPhone() {
  afterEach(function goBackToTheWeb() {
    vi.restoreAllMocks()
  })

  function createPhoneTheme(choices?: Parameters<typeof createTheme>[0]) {
    vi.spyOn(Platform, 'OS', 'get').mockReturnValue('ios')

    return createTheme(choices)
  }

  test('has its own colors for dark', function hasDarkColors() {
    const phoneTheme = createPhoneTheme()

    expect(phoneTheme.light.background).toBe('#ffffff')
    expect(phoneTheme.dark.background).toBe('#09090b')
  })

  test('uses the brand for the main button in light and dark', function usesTheBrand() {
    const phoneTheme = createPhoneTheme({ brand: '#2563eb' })

    expect(phoneTheme.light.primary).toBe('#2563eb')
    expect(phoneTheme.dark.primary).toBe('#2563eb')
  })

  test("keeps brand words readable on the app's own background", function readsOnOwnBackground() {
    const ownBackground = '#1f2937'
    const phoneTheme = createPhoneTheme({
      brand: '#2563eb',
      dark: { background: ownBackground },
    })

    const contrast = readContrast(phoneTheme.dark.primaryInk, ownBackground)

    expect(contrast).toBeGreaterThanOrEqual(4.5)
  })

  test('lets the app set one color without losing the others', function setsOneColor() {
    const phoneTheme = createPhoneTheme({ dark: { card: '#101820' } })

    expect(phoneTheme.dark.card).toBe('#101820')
    expect(phoneTheme.dark.background).toBe('#09090b')
    expect(phoneTheme.light.card).toBe('#ffffff')
  })
})

describe('corners and density', function cornersAndDensity() {
  test('change nothing until the app chooses them', function keepsToday() {
    const { light } = createTheme()

    expect(light.radiusMedium).toBe(8)
    expect(light.controlHeight).toBe(36)
    expect(light.labelSize).toBe(14)
  })

  test('square removes the rounding', function removesRounding() {
    const { light } = createTheme({ corners: 'square' })

    expect(light.radiusMedium).toBe(0)
    expect(light.radiusExtraLarge).toBe(0)
  })

  test('roomy makes a button big enough for a finger', function fitsAFinger() {
    const { light } = createTheme({ density: 'roomy' })

    expect(light.controlHeight).toBe(44)
  })
})
