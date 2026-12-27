import { entrancePresets } from 'base-native/entrance'
import { createLanguage } from 'base-native/language'
import { createTheme } from 'base-native/theme'
import { describe, expect, test } from 'vitest'

import { writeThemeCode } from './code'
import { readLanguageChoices } from './languages'
import {
  colorModeChoices,
  cornersChoices,
  createThemeFromSettings,
  defaultSettings,
  densityChoices,
  fontChoices,
  numbersChoices,
  shadowsChoices,
  speedChoices,
  type ThemeSettings,
} from './settings'

const brands = [null, '#2563eb', '#ffffff', '#000000']

function listEverySetting() {
  const everySetting: ThemeSettings[] = []

  for (const brand of brands) {
    for (const corners of cornersChoices) {
      for (const density of densityChoices) {
        for (const colorMode of colorModeChoices) {
          everySetting.push({
            ...defaultSettings,
            brand,
            corners,
            density,
            colorMode,
          })
        }
      }
    }
  }

  return [...everySetting, ...listMovingSettings(), fullSettings]
}

const fullSettings: ThemeSettings = {
  brand: '#2563eb',
  corners: 'round',
  density: 'roomy',
  colorMode: 'dark',
  font: 'Courier New',
  shadows: 'deep',
  entrance: 'slide-start',
  numbers: 'roll',
  selection: 'classic',
  speed: 'calm',
  language: 'french',
  vibration: 'on',
}

// Font, shadows and movement, each of them alone.
function listMovingSettings(): ThemeSettings[] {
  const changes: Partial<ThemeSettings>[] = [
    ...fontChoices.map(function changeFont(font) {
      return { font }
    }),
    ...shadowsChoices.map(function changeShadows(shadows) {
      return { shadows }
    }),
    ...entrancePresets.map(function changeEntrance(entrance) {
      return { entrance }
    }),
    ...numbersChoices.map(function changeNumbers(numbers) {
      return { numbers }
    }),
    ...speedChoices.map(function changeSpeed(speed) {
      return { speed }
    }),
  ]

  return changes.map(function addToDefault(change) {
    return { ...defaultSettings, ...change }
  })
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

function buildsTheChosenLanguage() {
  for (const language of ['german', 'french', 'hebrew'] as const) {
    const code = writeThemeCode({ ...defaultSettings, language })
    const [, afterStart = ''] = code.split('const language = ')
    const [languageCall] = afterStart.split('\n\n')
    const runCall = new Function('createLanguage', `return ${languageCall}`)
    const choices = readLanguageChoices(language) ?? {}

    expect(runCall(createLanguage)).toEqual(createLanguage(choices))
    expect(code).toContain('<ThemeProvider language={language}>')
  }
}

function turnsTheAppAround() {
  const hebrewCode = writeThemeCode({ ...defaultSettings, language: 'hebrew' })
  const germanCode = writeThemeCode({ ...defaultSettings, language: 'german' })

  expect(hebrewCode).toContain('<DirectionProvider direction="rtl">')
  expect(germanCode).not.toContain('DirectionProvider')
}

function connectsTheVibration() {
  const code = writeThemeCode({ ...defaultSettings, vibration: 'on' })

  expect(code).toContain("import * as Haptics from 'expo-haptics'")
  expect(code).toContain('Haptics.selectionAsync()')
  expect(code).toContain('<ThemeProvider vibrate={vibrate}>')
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
  test('builds exactly the chosen language', buildsTheChosenLanguage)
  test('a language read from the right turns the app around', turnsTheAppAround)
  test('connects the vibration of the phone', connectsTheVibration)
  test('sets light or dark when one is chosen', setsTheChosenMode)
  test('leaves out what is already the default', leavesOutTheDefaults)
})
