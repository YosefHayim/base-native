import { describe, expect, test } from 'vitest'

import en from '../en.json'
import { matchesFilter, readApiParts } from './api-settings'

const rows = [
  {
    name: 'size',
    kind: 'xs | sm | md',
    notes: 'Default md. Icon sizes are square.',
  },
  {
    name: 'entrance',
    kind: 'EntrancePreset',
    notes: 'Default: the design, or else rise. Plays when the button mounts.',
  },
  {
    name: 'width',
    kind: 'number',
    notes: 'Default 24, or the height.',
  },
  {
    name: 'onPress',
    kind: '(event: PressEvent | null) => void',
    notes: 'Called when the button is pressed.',
  },
  { name: 'label', kind: 'string', notes: 'Words on the button. Required.' },
]

function readOnlyPart() {
  const [part] = readApiParts('Button', rows)

  if (part == null) {
    throw new Error('The settings of the button are missing.')
  }

  return part
}

function findSetting(name: string) {
  return readOnlyPart().settings.find(function hasName(setting) {
    return setting.name == name
  })
}

function describeApiSettings() {
  test('what an app must give stands first', function putsRequiredFirst() {
    expect(readOnlyPart().settings[0]).toMatchObject({
      name: 'label',
      isRequired: true,
      meaning: 'Words on the button.',
    })
  })

  test('the default stands apart from what a setting does', function separatesTheDefault() {
    expect(findSetting('size')).toMatchObject({
      kinds: ['xs', 'sm', 'md'],
      defaultValue: 'md',
      meaning: 'Icon sizes are square.',
    })
  })

  test('a default that the design of the app can change says so', function namesTheDesign() {
    expect(findSetting('entrance')).toMatchObject({
      defaultValue: 'rise',
      meaning: `Plays when the button mounts. ${en.apiDesignDefault}`,
    })
  })

  test('a default that depends on something stays a full sentence', function keepsTheSentence() {
    expect(findSetting('width')).toMatchObject({
      defaultValue: null,
      meaning: 'Default 24, or the height.',
    })
  })

  test('a handler counts as an event, also when it takes a choice', function findsEvents() {
    const events = readOnlyPart().settings.filter(function isEvent(setting) {
      return matchesFilter(setting, 'events')
    })

    expect(events).toHaveLength(1)
    expect(events[0]?.kinds).toEqual(['(event: PressEvent | null) => void'])
  })
}

describe('settings in the API list', describeApiSettings)
