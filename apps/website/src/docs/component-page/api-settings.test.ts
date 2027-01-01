import { describe, expect, test } from 'vitest'

import { matchesFilter, readApiParts } from './api-settings'

const rows = [
  {
    name: 'size',
    kind: 'xs | sm | md',
    isRequired: false,
    defaultValue: 'md',
    notes: 'Icon sizes are square.',
  },
  {
    name: 'hint',
    kind: 'string',
    isRequired: false,
    notes: 'Required when there is no label. Default nothing.',
  },
  {
    name: 'onPress',
    kind: '(event: PressEvent | null) => void',
    isRequired: false,
    notes: 'Called when the button is pressed.',
  },
  {
    name: 'label',
    kind: 'string',
    isRequired: true,
    notes: 'Words on the button.',
  },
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

  test('the words of a sentence change nothing but the sentence', function keepsTheSentence() {
    expect(findSetting('hint')).toMatchObject({
      isRequired: false,
      defaultValue: undefined,
      meaning: 'Required when there is no label. Default nothing.',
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
