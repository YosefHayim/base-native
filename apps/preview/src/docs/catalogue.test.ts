import { describe, expect, test } from 'vitest'

import { type CatalogueEntry, pickEntriesInGroup } from './catalogue'

const buttonEntry: CatalogueEntry = {
  kind: 'live',
  name: 'Button',
  line: 'Open the control',
  href: '/components/button',
  group: 'component',
}

const logInEntry: CatalogueEntry = {
  kind: 'live',
  name: 'Log in',
  line: 'Open the control',
  href: '/components/log-in',
  group: 'screen',
}

const entries = [buttonEntry, logInEntry]

function keepsAComponentOffTheScreenList() {
  const screens = pickEntriesInGroup(entries, 'screen')

  expect(screens).toEqual([logInEntry])
}

function keepsAScreenOffTheComponentList() {
  const components = pickEntriesInGroup(entries, 'component')

  expect(components).toEqual([buttonEntry])
}

function returnsAnEmptyListWhenTheGroupHasNoCards() {
  const comingOnly: CatalogueEntry[] = [
    { kind: 'coming', name: 'Later', line: 'Not yet' },
  ]

  const screens = pickEntriesInGroup(comingOnly, 'screen')

  expect(screens).toEqual([])
}

function describePickEntriesInGroup() {
  test(
    'keeps a component off the screens list',
    keepsAComponentOffTheScreenList,
  )
  test(
    'keeps a screen off the components list',
    keepsAScreenOffTheComponentList,
  )
  test(
    'returns an empty list when the group has no cards',
    returnsAnEmptyListWhenTheGroupHasNoCards,
  )
}

describe('pickEntriesInGroup', describePickEntriesInGroup)
