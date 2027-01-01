import { describe, expect, test } from 'vitest'

import { readSettings } from './settings'

function readOneSetting(kind: string, defaultValue?: string) {
  const apiRows = [
    { name: 'size', kind, isRequired: false, defaultValue, notes: '' },
  ]
  const [setting] = readSettings({ controlName: 'Button', apiRows })

  return setting
}

function offersTheListedChoices() {
  const setting = readOneSetting('sm | md | lg', 'md')

  expect(setting?.kind).toEqual({ type: 'choice', choices: ['sm', 'md', 'lg'] })
  expect(setting?.defaultValue).toBe('md')
}

function readsTheDefaultEntrance() {
  const setting = readOneSetting('EntrancePreset', 'rise')

  expect(setting?.kind).toEqual({ type: 'entrance' })
  expect(setting?.defaultValue).toBe('rise')
}

function joinsChoicesOfSeveralRows() {
  const [setting] = readSettings({
    controlName: 'Banner',
    apiRows: [
      { name: 'design', kind: 'simple | split', isRequired: true, notes: '' },
      { name: 'design', kind: 'card | brand', isRequired: true, notes: '' },
    ],
  })

  expect(setting?.isRequired).toBe(true)
  expect(setting?.kind).toEqual({
    type: 'choice',
    choices: ['simple', 'split', 'card', 'brand'],
  })
}

function ignoresTheSentences() {
  const [setting] = readSettings({
    controlName: 'Toggle',
    apiRows: [
      {
        name: 'label',
        kind: 'boolean',
        isRequired: false,
        notes: 'Required when the toggle shows an icon. On by default.',
      },
    ],
  })

  expect(setting?.isRequired).toBe(false)
  expect(setting?.defaultValue).toBe(false)
}

function readsYesNoDefaults() {
  const offSetting = readOneSetting('boolean')
  const onSetting = readOneSetting('boolean', 'true')

  expect(offSetting?.defaultValue).toBe(false)
  expect(onSetting?.defaultValue).toBe(true)
}

function readsNumberDefaults() {
  const setting = readOneSetting('number', '24')

  expect(setting?.defaultValue).toBe(24)
}

function leavesOutWhatNobodyCanPick() {
  const kinds = ['ReactNode', 'string | null', '() => void', 'Date | null']

  for (const kind of kinds) {
    expect(readOneSetting(kind)?.kind).toBeNull()
  }
}

function describeReadSettings() {
  test('offers the choices listed in the docs table', offersTheListedChoices)
  test('starts with the default entrance', readsTheDefaultEntrance)
  test('joins choices listed over several rows', joinsChoicesOfSeveralRows)
  test('the words of a sentence change no setting', ignoresTheSentences)
  test('a yes-no setting is off unless the docs say on', readsYesNoDefaults)
  test('starts with the default amount', readsNumberDefaults)
  test('leaves out what nobody can pick', leavesOutWhatNobodyCanPick)
}

describe('settings read from the docs table', describeReadSettings)
