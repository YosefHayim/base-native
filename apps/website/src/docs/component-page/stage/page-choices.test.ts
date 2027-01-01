import { expect, test } from 'vitest'

import { cataloguePlaygrounds } from '@/docs/catalogue/catalogue-playgrounds'
import { listPanelSettings } from '@/docs/playground-section/drawing'
import type { SettingKind } from '@/docs/playground-section/settings'
import {
  findUsualView,
  hasChoices,
  leaveOutDefaults,
  listAddressNames,
  noChoices,
  readPageChoices,
  writePageChoices,
} from './page-choices'

const buttonPlayground = cataloguePlaygrounds['/components/button']

const playgrounds = Object.values(cataloguePlaygrounds).filter(
  function isThere(playground) {
    return playground != null
  },
)

function listPossibleValues(kind: SettingKind | null) {
  switch (kind?.type) {
    case 'choice':
      return kind.choices

    case 'yes-no':
      return [true, false]

    case 'number':
      return [kind.least, kind.least + kind.step, kind.most]

    case 'examples':
      return Object.values(kind.examples)

    case 'handler':
      return [kind.handler, undefined]

    case 'entrance':
      return ['none', 'rise']

    default:
      return []
  }
}

test('everything that somebody can choose on any page comes back from its link', function bringsEverythingBack() {
  let choiceCount = 0

  for (const playground of playgrounds) {
    for (const { id, kind } of listPanelSettings(playground)) {
      for (const settingValue of listPossibleValues(kind)) {
        const choices = { ...noChoices, changedValues: { [id]: settingValue } }
        const words = writePageChoices(choices, playground)
        const readAgain = readPageChoices(Object.fromEntries(words), playground)

        expect(words, id).toHaveLength(1)
        expect(readAgain, id).toEqual(choices)
        choiceCount += 1
      }
    }
  }

  expect(choiceCount).toBeGreaterThan(1000)
})

test('the device, the phones, the theme, the direction and the code come back from a link', function bringsStageBack() {
  const choices = {
    view: 'code',
    device: 'tablet',
    phones: 'android',
    theme: 'dark',
    isRightToLeft: true,
    changedValues: { 'Button variant': 'outline' },
  } as const

  const words = writePageChoices(choices, buttonPlayground)

  expect(words).toEqual([
    ['device', 'tablet'],
    ['phones', 'android'],
    ['theme', 'dark'],
    ['direction', 'rtl'],
    ['view', 'code'],
    ['variant', 'outline'],
  ])
  expect(readPageChoices(Object.fromEntries(words), buttonPlayground)).toEqual(
    choices,
  )
})

test('only what differs from the first view of the page stands in its address', function leavesDefaultsOut() {
  const choices = leaveOutDefaults(
    {
      view: 'preview',
      device: 'phone',
      phones: 'both',
      theme: null,
      isRightToLeft: false,
      changedValues: { 'Button variant': 'outline', 'Button size': 'default' },
    },
    {
      device: 'phone',
      phones: 'both',
      exampleValues: { 'Button size': 'default' },
    },
  )

  expect(writePageChoices(choices, buttonPlayground)).toEqual([
    ['variant', 'outline'],
  ])
})

test('the address names the phones only while phones are on the stage', function namesSeenPhones() {
  const choices = { ...noChoices, phones: 'android' } as const
  const defaults = {
    device: 'phone',
    phones: 'both',
    exampleValues: {},
  } as const

  const onPhone = leaveOutDefaults({ ...choices, device: 'phone' }, defaults)
  const onTablet = leaveOutDefaults({ ...choices, device: 'tablet' }, defaults)

  expect(writePageChoices(onPhone, null)).toEqual([['phones', 'android']])
  expect(writePageChoices(onTablet, null)).toEqual([['device', 'tablet']])
})

test('a view is left out of the address only when this browser would open it anyway', function namesUnexpectedView() {
  const firstVisit = findUsualView({
    firstDevice: 'phone',
    savedDevice: null,
    savedPhones: null,
  })
  const afterOtherChoices = findUsualView({
    firstDevice: 'phone',
    savedDevice: 'tablet',
    savedPhones: 'android',
  })

  expect(firstVisit).toEqual({ device: 'phone', phones: 'both' })
  expect(afterOtherChoices).toEqual({ device: null, phones: null })
})

test('a copied link names the device and the chosen phones, also the usual ones', function namesUsualView() {
  const usualChoices = {
    ...noChoices,
    device: 'phone',
    phones: 'both',
  } as const

  const choices = leaveOutDefaults(usualChoices, {
    device: null,
    phones: null,
    exampleValues: {},
  })

  expect(writePageChoices(choices, null)).toEqual([
    ['device', 'phone'],
    ['phones', 'both'],
  ])
})

test('a wrong or old link opens the usual page', function ignoresUnknownWords() {
  const choices = readPageChoices(
    {
      view: '',
      device: 'toaster',
      phones: '<script>',
      theme: ['dark', 'light'],
      direction: 'up',
      variant: '<b>loud</b>',
      size: ['lg', 'sm'],
      loading: 'yes',
      colorOfTheMoon: 'blue',
    },
    buttonPlayground,
  )

  expect(choices).toEqual(noChoices)
  expect(hasChoices(choices)).toBe(false)
})

test('a number outside of its range is ignored', function ignoresImpossibleNumbers() {
  let numberCount = 0

  for (const playground of playgrounds) {
    for (const setting of listPanelSettings(playground)) {
      if (setting.kind?.type != 'number') {
        continue
      }

      const { most } = setting.kind
      const changedValues = { [setting.id]: most }
      const words = writePageChoices(
        { ...noChoices, changedValues },
        playground,
      )

      for (const [addressName] of words) {
        for (const word of [String(most + 1), 'NaN', 'Infinity', '', ' 1']) {
          const choices = readPageChoices({ [addressName]: word }, playground)

          expect(hasChoices(choices), `${setting.id} ${word}`).toBe(false)
        }
      }

      numberCount += 1
    }
  }

  expect(numberCount).toBeGreaterThan(10)
})

test('words that somebody typed never stand in the address', function keepsTypedWordsOut() {
  let typedCount = 0

  for (const playground of playgrounds) {
    for (const { id, kind } of listPanelSettings(playground)) {
      if (kind?.type == 'words') {
        const changedValues = { [id]: 'my secret' }
        const words = writePageChoices(
          { ...noChoices, changedValues },
          playground,
        )

        expect(words, id).toEqual([])
        typedCount += 1
      }
    }
  }

  expect(typedCount).toBeGreaterThan(10)
})

test('no two choices of a page share a name in the address', function hasNoTwins() {
  for (const playground of playgrounds) {
    const names = listAddressNames(playground)

    expect(new Set(names).size).toBe(names.length)
    expect(names.join(' ')).not.toContain('utm_')
  }
})
