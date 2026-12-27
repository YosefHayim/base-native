import { describe, expect, test } from 'vitest'

import { createTheme, joinThemes } from './theme'

function keepsTheLookOfToday() {
  const { light } = createTheme()

  expect(light.font).toBeNull()
  expect(light.motion).toEqual({
    entrance: 'rise',
    numbers: 'none',
    selection: 'liquid',
    speed: 'normal',
  })
  expect(light.panelShadow).toBe(
    '0 12px 32px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0, 0, 0, 0.08)',
  )
  expect(light.dialogShadow).toBe('0 24px 64px rgba(0, 0, 0, 0.2)')
  expect(light.sheetShadow).toBe('0 0 48px rgba(0, 0, 0, 0.16)')
}

function sharesOneChoiceWithEveryPage() {
  const appTheme = createTheme({
    font: 'Inter',
    shadows: 'deep',
    motion: { numbers: 'roll' },
  })

  for (const theme of [appTheme.light, appTheme.dark, appTheme.page]) {
    expect(theme.font).toBe('Inter')
    expect(theme.motion.numbers).toBe('roll')
    expect(theme.motion.entrance).toBe('rise')
    expect(theme.panelShadow).not.toBe(createTheme().light.panelShadow)
  }
}

// The word none next to another shadow makes a browser drop both.
function leavesTheOtherShadowAlone() {
  const { light } = createTheme({ shadows: 'none' })

  expect(light.panelShadow).toBe('0 0 0 rgba(0, 0, 0, 0)')
  expect(light.dialogShadow).toBe(light.panelShadow)
  expect(light.sheetShadow).toBe(light.panelShadow)
}

function takesOverTheRest() {
  const appTheme = createTheme({
    brand: '#2563eb',
    corners: 'round',
    font: 'Inter',
    motion: { entrance: 'pop', selection: 'classic', speed: 'calm' },
  })
  const partTheme = createTheme({
    corners: 'square',
    motion: { speed: 'quick' },
  })

  const { light } = joinThemes(appTheme, partTheme)

  expect(light.radiusMedium).toBe(0)
  expect(light.motion.speed).toBe('quick')
  expect(light.primary).toBe('#2563eb')
  expect(light.font).toBe('Inter')
  expect(light.motion.entrance).toBe('pop')
  expect(light.motion.selection).toBe('classic')
}

function paintsAnotherBrandClean() {
  const appTheme = createTheme({
    brand: '#2563eb',
    light: { primary: '#123456' },
  })
  const partnerTheme = createTheme({ brand: '#9f1239' })

  expect(joinThemes(appTheme, partnerTheme).light.primary).toBe('#9f1239')
}

function keepsOneSetOfStyles() {
  const appTheme = createTheme({ corners: 'round' })
  const partTheme = createTheme({ density: 'compact' })

  expect(joinThemes(appTheme, partTheme)).toBe(joinThemes(appTheme, partTheme))
  expect(joinThemes(createTheme(), partTheme)).toBe(partTheme)
}

describe('the choices of a theme', function describeChoices() {
  test('an app that chose nothing looks as before', keepsTheLookOfToday)
  test('light, dark and the web page share them', sharesOneChoiceWithEveryPage)
  test('no shadow can stand next to another one', leavesTheOtherShadowAlone)
  test('a theme inside another one takes over the rest', takesOverTheRest)
  test(
    'another brand inside is not covered by the button color outside',
    paintsAnotherBrandClean,
  )
  test('the same two themes join only once', keepsOneSetOfStyles)
})
