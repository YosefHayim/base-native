import { describe, expect, test } from 'vitest'

import {
  countSettings,
  findSettings,
  type SettingsGroup,
} from './settings-rows'

function doNothing() {}

const groups: SettingsGroup[] = [
  {
    id: 'look',
    title: 'Look',
    rows: [
      {
        kind: 'choice',
        id: 'appearance',
        title: 'Appearance',
        chosenId: 'light',
        choices: [
          { id: 'light', label: 'Light' },
          { id: 'dark', label: 'Dark' },
        ],
        onChoose: doNothing,
      },
      { kind: 'value', id: 'space', title: 'Space used', value: '1.2 GB' },
    ],
  },
  {
    id: 'news',
    title: 'Notifications',
    rows: [
      {
        kind: 'switch',
        id: 'summary',
        title: 'Weekly summary',
        alsoCalled: ['email'],
        checked: true,
        onChange: doNothing,
      },
    ],
  },
]

function listFoundIds(searched: string) {
  return findSettings(groups, searched).flatMap(function listIds(group) {
    return group.rows.map(function readId(row) {
      return row.id
    })
  })
}

function findsByTheChoiceInside() {
  expect(listFoundIds('dark')).toEqual(['appearance'])
}

function findsByAnotherName() {
  expect(listFoundIds('EMAIL')).toEqual(['summary'])
}

function needsEveryWord() {
  expect(listFoundIds('weekly summary')).toEqual(['summary'])
  expect(listFoundIds('weekly dark')).toEqual([])
}

function leavesOutEmptyGroups() {
  const foundGroups = findSettings(groups, 'space')

  expect(foundGroups).toHaveLength(1)
  expect(foundGroups[0]?.title).toBe('Look')
}

function showsAllWithoutASearch() {
  expect(listFoundIds('  ')).toEqual(['appearance', 'space', 'summary'])
}

function countsEveryGroup() {
  expect(countSettings(groups)).toBe(3)
}

describe('searching settings', function describeSettingsSearch() {
  test('finds a setting by one of its choices', findsByTheChoiceInside)
  test('finds a setting by another name for it', findsByAnotherName)
  test('needs every word that was typed', needsEveryWord)
  test('leaves out groups without a found row', leavesOutEmptyGroups)
  test('shows everything while nothing is typed', showsAllWithoutASearch)
  test('counts the rows of every group', countsEveryGroup)
})
