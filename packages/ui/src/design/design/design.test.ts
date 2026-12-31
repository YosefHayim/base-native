import { Platform } from 'react-native'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { readContrast } from '../brand-colors'
import {
  createDesign,
  createDesignStyleSheet,
  design,
  readDesignColor,
} from './design'

function writesLightAndDarkColors() {
  const sheet = createDesignStyleSheet()

  expect(sheet).toContain(':root{')
  expect(sheet).toContain('--tm-background:#ffffff')
  expect(sheet).toContain(':root[data-theme=dark]{')
  expect(sheet).toContain('--tm-background:#09090b')
  expect(sheet).toContain('--tm-foreground:#fafafa')
  expect(sheet).toContain('--tm-codePlain:#000000')
  expect(sheet).toContain('--tm-codeKeyword:#AF00DB')
  expect(sheet).toContain('--tm-codePlain:#D4D4D4')
  expect(sheet).toContain('--tm-codeKeyword:#C586C0')
}

function drawsItsOwnKeyboardRing() {
  const sheet = createDesignStyleSheet()

  expect(sheet).toContain(
    ':where(:focus-visible){outline:2px solid var(--tm-focusRing)',
  )
}

function followsTheReadersDevice() {
  const sheet = createDesignStyleSheet(createDesign(), 'system')

  expect(sheet).toContain('@media (prefers-color-scheme: dark)')
}

function staysLightWhenTheAppChoseLight() {
  const sheet = createDesignStyleSheet(createDesign(), 'light')

  expect(sheet).not.toContain('prefers-color-scheme')
}

function ignoresThePageWhenTheAppChose() {
  const lightSheet = createDesignStyleSheet(createDesign(), 'light')
  const darkSheet = createDesignStyleSheet(createDesign(), 'dark')

  expect(lightSheet).not.toContain(':root[data-theme=dark]')
  expect(darkSheet).toContain(':root,:root[data-theme]{--tm-background:#09090b')
}

function resolvesDesignTokens() {
  expect(readDesignColor('foreground', design)).toBe(design.foreground)
  expect(readDesignColor('destructive', design)).toBe(design.destructive)
}

function keepsLiteralColors() {
  expect(readDesignColor('#123456', design)).toBe('#123456')
}

describe('createDesignStyleSheet', function describeCreateDesignStyleSheet() {
  test('writes light and dark colors', writesLightAndDarkColors)
  test(
    'draws one calm ring in place of the browser’s own',
    drawsItsOwnKeyboardRing,
  )
  test('can follow the device into dark', followsTheReadersDevice)
  test('stays light when the app chose light', staysLightWhenTheAppChoseLight)
  test(
    'keeps the mode the app chose, whatever the page says',
    ignoresThePageWhenTheAppChose,
  )
})

describe('readDesignColor', function describeReadDesignColor() {
  test('resolves design tokens', resolvesDesignTokens)
  test('keeps literal colors', keepsLiteralColors)
})

describe('a design on a phone', function designOnAPhone() {
  afterEach(function goBackToTheWeb() {
    vi.restoreAllMocks()
  })

  function createPhoneDesign(choices?: Parameters<typeof createDesign>[0]) {
    vi.spyOn(Platform, 'OS', 'get').mockReturnValue('ios')

    return createDesign(choices)
  }

  test('has its own colors for dark', function hasDarkColors() {
    const phoneDesign = createPhoneDesign()

    expect(phoneDesign.light.background).toBe('#ffffff')
    expect(phoneDesign.dark.background).toBe('#09090b')
  })

  test('uses the brand for the main button in light and dark', function usesTheBrand() {
    const phoneDesign = createPhoneDesign({ brand: '#2563eb' })

    expect(phoneDesign.light.primary).toBe('#2563eb')
    expect(phoneDesign.dark.primary).toBe('#2563eb')
  })

  test("keeps brand words readable on the app's own background", function readsOnOwnBackground() {
    const ownBackground = '#1f2937'
    const phoneDesign = createPhoneDesign({
      brand: '#2563eb',
      dark: { background: ownBackground },
    })

    const contrast = readContrast(phoneDesign.dark.primaryInk, ownBackground)

    expect(contrast).toBeGreaterThanOrEqual(4.5)
  })

  test('lets the app set one color without losing the others', function setsOneColor() {
    const phoneDesign = createPhoneDesign({ dark: { card: '#101820' } })

    expect(phoneDesign.dark.card).toBe('#101820')
    expect(phoneDesign.dark.background).toBe('#09090b')
    expect(phoneDesign.light.card).toBe('#ffffff')
  })
})

describe('corners and density', function cornersAndDensity() {
  test('change nothing until the app chooses them', function keepsToday() {
    const { light } = createDesign()

    expect(light.radiusMedium).toBe(8)
    expect(light.controlHeight).toBe(36)
    expect(light.labelSize).toBe(14)
  })

  test('square removes the rounding', function removesRounding() {
    const { light } = createDesign({ corners: 'square' })

    expect(light.radiusMedium).toBe(0)
    expect(light.radiusExtraLarge).toBe(0)
  })

  test('roomy makes a button big enough for a finger', function fitsAFinger() {
    const { light } = createDesign({ density: 'roomy' })

    expect(light.controlHeight).toBe(44)
  })
})
