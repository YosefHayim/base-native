import { settingsOfEmptyCode } from 'touchmade/kit-command/kit-code.mjs'
import { kitComponents, kitScreens } from 'touchmade/kit-command/kit-list.mjs'
import { describe, expect, test } from 'vitest'

import {
  colorModeChoices,
  cornersChoices,
  defaultSettings,
  densityChoices,
  fontChoices,
  languageChoices,
  numbersChoices,
  peopleChoices,
  selectionChoices,
  shadowsChoices,
  speedChoices,
  vibrationChoices,
} from '@/design-editor/settings'

import { pieces, screens } from './every-kit-part'
import {
  type AppKit,
  readKitAddress,
  writeCode,
  writeKitAddress,
} from './kit-address'
import { basicPicks, startingSets } from './starting-sets'

const shop: AppKit = {
  settings: {
    ...defaultSettings,
    brand: '#0f766e',
    corners: 'round',
    colorMode: 'dark',
    language: 'hebrew',
  },
  picks: ['stepper', 'cart-screen'],
}

function readName({ name }: { name: string }) {
  return name
}

describe('the address of a kit', function describeAddress() {
  test('keeps the picks and the design', function keepEverything() {
    expect(readKitAddress(writeKitAddress(shop)).kit).toEqual(shop)
  })

  test('shows the basics to a first visitor', function startWithBasics() {
    const { kit } = readKitAddress({})

    expect(kit).toEqual({ settings: defaultSettings, picks: basicPicks })
    expect(writeKitAddress(kit)).toEqual({})
  })

  test('stays empty after everything was removed', function stayEmpty() {
    const emptyKit = { settings: defaultSettings, picks: [] }

    expect(readKitAddress(writeKitAddress(emptyKit)).kit).toEqual(emptyKit)
  })

  test('opens the same kit from its short code', function openCode() {
    const { kit, problem } = readKitAddress({ kit: writeCode(shop) })

    expect(kit).toEqual(shop)
    expect(problem).toBeNull()
  })

  test('says why a broken code does not open', function sayProblem() {
    const { kit, problem } = readKitAddress({ kit: '1-0f766e-01-zz' })

    expect(kit.picks).toEqual([])
    expect(problem).not.toBeNull()
  })

  test('leaves out names that Touchmade never had', function leaveOut() {
    const { kit } = readKitAddress({ picks: 'button.nope.corners:round' })

    expect(kit.picks).toEqual(['button'])
  })

  test('knows a component by its old name', function knowOldName() {
    const { kit } = readKitAddress({ picks: 'button.badge-group' })

    expect(kit.picks).toEqual(['button', 'badge-link'])
  })

  test('takes a component once', function takeOnce() {
    expect(readKitAddress({ picks: 'button.button' }).kit.picks).toEqual([
      'button',
    ])
  })
})

describe('the short code of a kit', function describeCode() {
  test('starts from the same design as the page', function sameStart() {
    expect(settingsOfEmptyCode).toEqual(defaultSettings)
  })

  test('has a place for every choice on the page', function knowEveryChoice() {
    const choicesOnPage = {
      corners: cornersChoices,
      density: densityChoices,
      colorMode: colorModeChoices,
      font: fontChoices,
      shadows: shadowsChoices,
      people: peopleChoices,
      numbers: numbersChoices,
      selection: selectionChoices,
      speed: speedChoices,
      language: languageChoices,
      vibration: vibrationChoices,
    }

    for (const [name, choices] of Object.entries(choicesOnPage)) {
      for (const choice of choices) {
        const settings = { ...defaultSettings, [name]: choice }
        const code = writeCode({ settings, picks: ['button'] })

        expect(readKitAddress({ kit: code }).kit.settings).toEqual(settings)
      }
    }
  })
})

describe('what can be picked', function describePicks() {
  test('every component and screen shows on the phone', function showAll() {
    expect(pieces.map(readName)).toEqual(kitComponents.map(readName))
    expect(screens.map(readName)).toEqual(kitScreens.map(readName))
  })

  test('a starting set only has what can be picked', function knownSets() {
    const names = [...kitComponents, ...kitScreens].map(readName)

    for (const { picks } of startingSets) {
      expect(names).toEqual(expect.arrayContaining([...picks]))
    }
  })
})
