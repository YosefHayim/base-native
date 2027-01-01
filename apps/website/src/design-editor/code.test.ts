import { createDesign } from 'touchmade/design'
import { entrancePresets } from 'touchmade/entrance'
import { createLanguage } from 'touchmade/language'
import { cutPeople } from 'touchmade/people-cut'
import { inkPeople } from 'touchmade/people-ink'
import { describe, expect, test } from 'vitest'

import { writeDesignCode } from './code'
import { readLanguageChoices } from './languages'
import {
  colorModeChoices,
  cornersChoices,
  createDesignFromSettings,
  type DesignSettings,
  defaultSettings,
  densityChoices,
  fontChoices,
  numbersChoices,
  peopleChoices,
  shadowsChoices,
  speedChoices,
} from './settings'

const brands = [null, '#2563eb', '#ffffff', '#000000']

function listEverySetting() {
  const everySetting: DesignSettings[] = []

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

const fullSettings: DesignSettings = {
  brand: '#2563eb',
  corners: 'round',
  density: 'roomy',
  colorMode: 'dark',
  font: 'Courier New',
  shadows: 'deep',
  people: 'cut',
  entrance: 'slide-start',
  numbers: 'roll',
  selection: 'classic',
  speed: 'calm',
  language: 'french',
  vibration: 'on',
}

// Font, shadows and movement, each of them alone.
function listMovingSettings(): DesignSettings[] {
  const changes: Partial<DesignSettings>[] = [
    ...fontChoices.map(function changeFont(font) {
      return { font }
    }),
    ...shadowsChoices.map(function changeShadows(shadows) {
      return { shadows }
    }),
    ...peopleChoices.map(function changePeople(people) {
      return { people }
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

// Runs the createDesign call of the code on the page, as a reader's app would.
function runDesignCode(code: string) {
  const [, afterStart] = code.split('const design = ')

  if (afterStart == null) {
    return createDesign()
  }

  const [designCall] = afterStart.split('\n\n')
  const runCall = new Function(
    'createDesign',
    'cutPeople',
    'inkPeople',
    `return ${designCall}`,
  )

  return runCall(createDesign, cutPeople, inkPeople)
}

function buildsTheDesignOnScreen() {
  for (const settings of listEverySetting()) {
    const designFromCode = runDesignCode(writeDesignCode(settings))

    expect(designFromCode).toEqual(createDesignFromSettings(settings))
  }
}

function buildsTheChosenLanguage() {
  for (const language of ['german', 'french', 'hebrew'] as const) {
    const code = writeDesignCode({ ...defaultSettings, language })
    const [, afterStart = ''] = code.split('const language = ')
    const [languageCall] = afterStart.split('\n\n')
    const runCall = new Function('createLanguage', `return ${languageCall}`)
    const choices = readLanguageChoices(language) ?? {}

    expect(runCall(createLanguage)).toEqual(createLanguage(choices))
    expect(code).toContain('<DesignProvider language={language}>')
  }
}

function turnsTheAppAround() {
  const hebrewCode = writeDesignCode({ ...defaultSettings, language: 'hebrew' })
  const germanCode = writeDesignCode({ ...defaultSettings, language: 'german' })

  expect(hebrewCode).toContain('<DirectionProvider direction="rtl">')
  expect(germanCode).not.toContain('DirectionProvider')
}

function connectsTheVibration() {
  const code = writeDesignCode({ ...defaultSettings, vibration: 'on' })

  expect(code).toContain("import * as Haptics from 'expo-haptics'")
  expect(code).toContain('Haptics.selectionAsync()')
  expect(code).toContain('<DesignProvider vibrate={vibrate}>')
}

function importsTheChosenPeople() {
  const inkCode = writeDesignCode({ ...defaultSettings, people: 'ink' })

  expect(inkCode).toContain("import { inkPeople } from 'touchmade/people-ink'")
  expect(inkCode).toContain('createDesign({\n  people: inkPeople,\n})')
}

function setsTheChosenMode() {
  const darkCode = writeDesignCode({ ...defaultSettings, colorMode: 'dark' })

  expect(darkCode).toContain('<DesignProvider colorMode="dark">')
}

function leavesOutTheDefaults() {
  const defaultCode = writeDesignCode(defaultSettings)
  const roundCode = writeDesignCode({ ...defaultSettings, corners: 'round' })

  expect(defaultCode).toContain('<DesignProvider>')
  expect(defaultCode).not.toContain('createDesign')
  expect(roundCode).toContain("createDesign({\n  corners: 'round',\n})")
  expect(roundCode).toContain('<DesignProvider design={design}>')
}

describe('code of the design', function describeDesignCode() {
  test(
    'builds exactly the design on screen, for every setting',
    buildsTheDesignOnScreen,
  )
  test('builds exactly the chosen language', buildsTheChosenLanguage)
  test('a language read from the right turns the app around', turnsTheAppAround)
  test('connects the vibration of the phone', connectsTheVibration)
  test('imports the look chosen for people', importsTheChosenPeople)
  test('sets light or dark when one is chosen', setsTheChosenMode)
  test('leaves out what is already the default', leavesOutTheDefaults)
})
