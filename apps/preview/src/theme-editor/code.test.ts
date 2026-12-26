import { createTheme } from 'base-native/theme'
import { describe, expect, test } from 'vitest'

import { writeThemeCode } from './code'
import {
  colorModeChoices,
  cornersChoices,
  createThemeFromSettings,
  defaultSettings,
  densityChoices,
  type ThemeSettings,
} from './settings'

const brands = [null, '#2563eb', '#ffffff', '#000000']

function listEverySetting() {
  const everySetting: ThemeSettings[] = []

  for (const brand of brands) {
    for (const corners of cornersChoices) {
      for (const density of densityChoices) {
        for (const colorMode of colorModeChoices) {
          everySetting.push({ brand, corners, density, colorMode })
        }
      }
    }
  }

  return everySetting
}

// Runs the createTheme call of the code on the page, as a reader's app would.
function runThemeCode(code: string) {
  const [, afterStart] = code.split('const theme = ')

  if (afterStart == null) {
    return createTheme()
  }

  const [themeCall] = afterStart.split('\n\n')
  const runCall = new Function('createTheme', `return ${themeCall}`)

  return runCall(createTheme)
}

function buildsTheThemeOnScreen() {
  for (const settings of listEverySetting()) {
    const themeFromCode = runThemeCode(writeThemeCode(settings))

    expect(themeFromCode).toEqual(createThemeFromSettings(settings))
  }
}

function setsTheChosenMode() {
  const darkCode = writeThemeCode({ ...defaultSettings, colorMode: 'dark' })

  expect(darkCode).toContain('<ThemeProvider colorMode="dark">')
}

function leavesOutTheDefaults() {
  const defaultCode = writeThemeCode(defaultSettings)
  const roundCode = writeThemeCode({ ...defaultSettings, corners: 'round' })

  expect(defaultCode).toContain('<ThemeProvider>')
  expect(defaultCode).not.toContain('createTheme')
  expect(roundCode).toContain("createTheme({\n  corners: 'round',\n})")
  expect(roundCode).toContain('<ThemeProvider theme={theme}>')
}

describe('code of the theme', function describeThemeCode() {
  test(
    'builds exactly the theme on screen, for every setting',
    buildsTheThemeOnScreen,
  )
  test('sets light or dark when one is chosen', setsTheChosenMode)
  test('leaves out what is already the default', leavesOutTheDefaults)
})
