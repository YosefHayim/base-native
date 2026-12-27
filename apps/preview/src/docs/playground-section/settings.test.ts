import { describe, expect, test } from 'vitest'

import { readSettings } from './settings'

function readOneSetting(kind: string, notes: string) {
  const apiRows = [{ name: 'size', kind, notes }]
  const [setting] = readSettings({ controlName: 'Button', apiRows })

  return setting
}

function offersTheListedChoices() {
  const setting = readOneSetting(
    'sm | md | lg',
    'Default md. Icons are square.',
  )

  expect(setting?.kind).toEqual({ type: 'choice', choices: ['sm', 'md', 'lg'] })
  expect(setting?.defaultValue).toBe('md')
}

function readsTheDefaultEntrance() {
  const setting = readOneSetting(
    'EntrancePreset',
    'Default: the design, or else rise. Plays once.',
  )

  expect(setting?.kind).toEqual({ type: 'entrance' })
  expect(setting?.defaultValue).toBe('rise')
}

function joinsChoicesOfSeveralRows() {
  const [setting] = readSettings({
    controlName: 'Banner',
    apiRows: [
      { name: 'design', kind: 'simple | split', notes: 'Required.' },
      { name: 'design', kind: 'card | brand', notes: 'Cards.' },
    ],
  })

  expect(setting?.isRequired).toBe(true)
  expect(setting?.kind).toEqual({
    type: 'choice',
    choices: ['simple', 'split', 'card', 'brand'],
  })
}

function readsYesNoDefaults() {
  const offSetting = readOneSetting('boolean', 'Stops every press.')
  const onSetting = readOneSetting('boolean', 'Default true.')

  expect(offSetting?.defaultValue).toBe(false)
  expect(onSetting?.defaultValue).toBe(true)
}

function readsNumberDefaults() {
  const setting = readOneSetting('number', 'Default 24, or the height.')

  expect(setting?.defaultValue).toBe(24)
}

function leavesOutWhatNobodyCanPick() {
  const kinds = ['ReactNode', 'string | null', '() => void', 'Date | null']

  for (const kind of kinds) {
    expect(readOneSetting(kind, '')?.kind).toBeNull()
  }
}

function describeReadSettings() {
  test('offers the choices listed in the docs table', offersTheListedChoices)
  test('reads the default entrance from the notes', readsTheDefaultEntrance)
  test('joins choices listed over several rows', joinsChoicesOfSeveralRows)
  test('a yes-no setting is off unless the docs say on', readsYesNoDefaults)
  test('reads the default amount from the notes', readsNumberDefaults)
  test('leaves out what nobody can pick', leavesOutWhatNobodyCanPick)
}

describe('settings read from the docs table', describeReadSettings)
